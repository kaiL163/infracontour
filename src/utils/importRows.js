export const templates = {
  'Ограничения скорости': ['span_code', 'km_start', 'km_end', 'speed', 'valid_to'],
  'Технологические окна': ['span_code', 'km_start', 'km_end', 'valid_to'],
  'Плановые ремонты': ['span_code', 'km_start', 'km_end', 'valid_to'],
  'Базы ВП': ['name', 'lat', 'lon'],
};

function csvRows(text) {
  const delimiter = text.split(/\r?\n/, 1)[0].includes(';') ? ';' : ',';
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (char === delimiter || char === '\n')) {
      row.push(cell.trim());
      cell = '';
      if (char === '\n') {
        rows.push(row);
        row = [];
      }
    } else cell += char;
  }
  if (quoted) throw new Error('В CSV не закрыты кавычки.');
  if (cell || row.length) rows.push([...row, cell.trim()]);
  return rows;
}

async function spreadsheet(file) {
  const bytes = await file.arrayBuffer();
  const view = new DataView(bytes);
  const number = offset => view.getUint32(offset, true);
  const short = offset => view.getUint16(offset, true);
  const decoder = new TextDecoder();
  let end = bytes.byteLength - 22;
  while (end >= 0 && end > bytes.byteLength - 65600 && number(end) !== 0x06054b50) end--;
  if (end < 0 || number(end) !== 0x06054b50) throw new Error('Не удалось открыть XLSX.');
  let offset = number(end + 16);
  const docs = {};
  for (let i = 0; i < short(end + 10); i++) {
    const name = decoder.decode(new Uint8Array(bytes, offset + 46, short(offset + 28)));
    if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
      const local = number(offset + 42);
      const start = local + 30 + short(local + 26) + short(local + 28);
      const packed = file.slice(start, start + number(offset + 20));
      const stream = short(offset + 10) === 0 ? packed.stream() : packed.stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const reader = stream.getReader();
      let size = 0;
      const parts = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 32000000) {
          await reader.cancel();
          throw new Error('Для большого листа используйте CSV.');
        }
        parts.push(value);
      }
      docs[name] = new DOMParser().parseFromString(await new Blob(parts).text(), 'application/xml');
    }
    offset += 46 + short(offset + 28) + short(offset + 30) + short(offset + 32);
  }
  const sheet = docs['xl/worksheets/sheet1.xml'];
  if (!sheet) throw new Error('В книге нет первого листа.');
  const strings = Array.from(docs['xl/sharedStrings.xml']?.querySelectorAll('si') || [], item => item.textContent);
  return Array.from(sheet.querySelectorAll('row'), row => {
    const fields = [];
    for (const cell of row.querySelectorAll('c')) {
      const column = cell.getAttribute('r')?.match(/^[A-Z]{1,3}/)?.[0];
      const index = column ? [...column].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1 : fields.length;
      const value = cell.querySelector('v, is')?.textContent || '';
      fields[index] = cell.getAttribute('t') === 's' ? strings[value] : value;
    }
    return fields;
  });
}

export async function inspectFile(file, entity) {
  if (!file || file.size > 200 * 1024 * 1024) throw new Error('Выберите файл до 200 МБ.');
  const ext = file.name.split('.').pop().toLowerCase();
  const columns = templates[entity];
  let rows;
  if (ext === 'geojson') {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.features)) throw new Error('Нужна коллекция объектов GeoJSON.');
    rows = data.features.map(item => {
      const [lon, lat] = item.geometry?.type === 'Point' ? item.geometry.coordinates : [];
      return { lon, lat, ...item.properties };
    });
  } else {
    if (!['csv', 'xlsx'].includes(ext)) throw new Error('Доступны CSV, XLSX и GeoJSON.');
    const [header, ...values] = ext === 'xlsx' ? await spreadsheet(file) : csvRows(await file.text());
    const missing = columns.filter(key => !header?.includes(key));
    if (missing.length) throw new Error('Не хватает полей: ' + missing.join(', '));
    rows = values.filter(row => row.some(Boolean)).map(row => Object.fromEntries(columns.map(key => [key, row[header.indexOf(key)]])));
  }
  if (!rows.length) throw new Error('Файл не содержит записей.');
  const errors = [];
  rows.forEach((row, i) => {
    for (const key of columns) {
      const value = String(row[key] ?? '').trim();
      let reason;
      if (!value) reason = 'Обязательное поле не заполнено';
      else if (key === 'valid_to' && !Number.isFinite(Date.parse(value)) && !/^\d{5}$/.test(value)) reason = 'Некорректная дата';
      else if (['speed', 'km_start', 'km_end', 'lat', 'lon'].includes(key) && !Number.isFinite(Number(value))) reason = 'Ожидается число';
      else if (key === 'km_end' && Number(value) < Number(row.km_start)) reason = 'Конец участка раньше начала';
      else if (key === 'speed' && Number(value) <= 0) reason = 'Скорость должна быть положительной';
      else if ((key === 'lat' && Math.abs(value) > 90) || (key === 'lon' && Math.abs(value) > 180)) reason = 'Некорректные координаты';
      if (reason) errors.push([i + (ext === 'geojson' ? 1 : 2), key, value || '—', reason]);
    }
  });
  return { name: file.name, count: rows.length, errors };
}
