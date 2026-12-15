import { localStamp } from '../utils/time';
import { useRef, useState } from 'react';
import { IOSSwitch } from '../component/FilterItem/FilterItem';
import { Chip, Heading, Table } from '../component/Workspace';
import { inspectFile, templates } from '../utils/importRows';
import { downloadCSV, useSession, logAction, useStored, stamp, shortName } from '../utils/demo';
import uploadIcon from '../images/icon/upload.svg';
import './import.scss';

const versions = [
  ['v14', '+1 830 записей', 'Сидорова А. В.', '2026-11-25T10:12:00+04:00'],
  ['v13', 'замена за период', 'Сидорова А. В.', '2026-11-18T09:40:00+04:00'],
  ['v12', '+2 410 записей', 'Админ', '2026-11-11T10:05:00+04:00'],
  ['v11', 'первичная загрузка', 'Админ', '2026-11-04T10:30:00+04:00'],
];
const sample = {
  name: 'speed_restrictions_nov.xlsx', count: 48213, errors: [
    ['1 204', 'km_end', '1009', 'Конец участка раньше начала'],
    ['3 877', 'span_code', 'СМ-БЗ-7', 'Перегон не найден в справочнике'],
    ['9 512', 'valid_to', '31.11.2026', 'Некорректная дата'],
    ['12 040', 'speed', '—', 'Обязательное поле не заполнено'],
  ],
};
const headings = ['Строка', 'Поле', 'Значение', 'Причина'];

export const ImportData = () => {
  const { user } = useSession();
  const input = useRef(null);
  const [entity, setEntity] = useState(Object.keys(templates)[0]);
  const [mode, setMode] = useState('Обновление по ключу');
  const [dry, setDry] = useState(true);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(sample);
  const [notice, setNotice] = useState('');
  const [data, setData] = useStored('versions', { list: versions, current: 'v14' });

  const inspect = async file => {
    if (!file || busy) return;
    setBusy(true);
    setNotice('');
    setReport(null);
    try {
      const result = await inspectFile(file, entity);
      setReport(result);
      if (!dry && !result.errors.length) {
        const id = 'v' + (Number(data.list[0][0].slice(1)) + 1);
        const row = [id, result.count + ' записей · ' + mode, shortName(user), stamp()];
        setData({ current: id, list: [row, ...data.list] });
        logAction(user, 'Импорт данных', entity, id + ' · ' + result.name);
        setNotice('Демоверсия ' + id + ' добавлена. Исходный файл не сохраняется.');
      } else if (dry) setNotice('Пробный прогон завершён. Версия не создана.');
    } catch (error) {
      setNotice('Ошибка проверки. ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="workspace import">
      <Heading title="Импорт данных" subtitle="Загрузка из CSV, XLSX и GeoJSON по шаблонам">
        <button onClick={() => downloadCSV(entity, [templates[entity]])}>Скачать шаблон CSV</button>
      </Heading>
      <div className="columns">
        <div className="stack">
          <section className="panel stack">
            <h2>Новая загрузка</h2>
            <div className="dropzone" onDragOver={event => event.preventDefault()} onDrop={event => {
              event.preventDefault();
              inspect(event.dataTransfer.files[0]);
            }}>
              <img src={uploadIcon} width="24" height="24" alt="" />
              <strong>Перетащите файл CSV, XLSX или GeoJSON</strong>
              <small>до 200 МБ, кодировка UTF-8</small>
              <input ref={input} hidden type="file" accept=".csv,.xlsx,.geojson" onChange={event => {
                inspect(event.target.files[0]);
                event.target.value = '';
              }} />
              <button disabled={busy} className="secondary" onClick={() => input.current.click()}>{busy ? 'Проверка…' : 'Выбрать файл'}</button>
            </div>
            <div className="pair">
              <label>Сущность<select disabled={busy} value={entity} onChange={event => {
                setEntity(event.target.value);
                setReport(null);
                setNotice('');
              }}>{Object.keys(templates).map(name => <option key={name}>{name}</option>)}</select></label>
              <label>Режим загрузки<select disabled={busy} value={mode} onChange={event => setMode(event.target.value)}>
                <option>Обновление по ключу</option><option>Замена за период</option><option>Добавление записей</option>
              </select></label>
            </div>
            <label className="bar">Пробный прогон без записи в базу<IOSSwitch disabled={busy} checked={dry} onChange={event => setDry(event.target.checked)} /></label>
            {notice && <p role="status">{notice}</p>}
          </section>
          {report && (
            <>
              <section className="panel stack">
                <div className="bar">
                  <div><strong>{report.name}</strong><small>{report.count.toLocaleString('ru-RU')} строк · {mode}</small></div>
                  <Chip tone={report === sample ? 'blue' : report.errors.length ? 'red' : 'green'}>
                    {report === sample ? 'Пример проверки' : report.errors.length ? 'Есть ошибки' : 'Проверено'}
                  </Chip>
                </div>
                <progress value={report === sample ? 34718 : report.count} max={report.count} />
                <small>{report === sample ? 'Проверено 34 718 из 48 213 строк · 37 ошибок, показаны первые 4' : 'Проверено строк: ' + report.count + ' · ошибок: ' + report.errors.length}</small>
              </section>
              <section className="panel">
                <div className="bar"><h2>Отчёт об ошибках</h2>
                  <button className="bare" onClick={() => downloadCSV('errors', [headings, ...report.errors])}>Скачать CSV</button>
                </div>
                {report.errors.length ? <Table headings={headings}>
                  {report.errors.slice(0, 100).map((row, i) => <tr key={i}>{row.map((value, j) => <td className={j === 3 ? 'error wrap' : ''} key={j}>{value}</td>)}</tr>)}
                </Table> : <p>Ошибок нет.</p>}
              </section>
            </>
          )}
        </div>
        <section className="panel">
          <h2>Версии наборов данных</h2>
          {data.list.map(([id, label, name, time]) => (
            <div className="row" key={id}>
              <div><strong>{id}</strong> {id === data.current && <Chip tone="green">текущая</Chip>}<small>{time && localStamp(time) + ' · '}{label}</small><small>{name}</small></div>
              {id !== data.current && <button disabled={busy} onClick={() => {
                logAction(user, 'Откат версии данных', 'Демоверсия', data.current + ' → ' + id);
                setData({ ...data, current: id });
                setNotice('Выбрана демоверсия ' + id);
              }}>Откатить</button>}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
