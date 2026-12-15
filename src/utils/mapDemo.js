import railway from '../data/samara-railway.json' with { type: 'json' };

export const stations = railway.stations.map(([name, lat, lon]) => ({
  id: name, name, type: 'station', centroid: { lat, lon },
}));

const sectionPositions = (start, end) =>
  railway.sections.find(item => item.start === start && item.end === end).positions;

export const demoTime = new Date(2026, 10, 29, 14);

export const restrictions = [
  ['speed', 3, 4, '#e5ac00', '1012 – 1015', 'Ограничение скорости до 40 км/ч', -2, 16, '40 км/ч'],
  ['speed', 6, 7, '#e5ac00', '1060 – 1072', 'Ограничение скорости до 60 км/ч', 6, 54, '60 км/ч'],
  ['windows', 4, 5, '#925cff', '1016 – 1023', 'Технологическое окно с 16:00 до 19:00', 2, 5],
  ['planned', 9, 10, '#3385ff', '998 – 1003', 'Плановый ремонт пути', -4, 18],
  ['unplanned', 2, 4, '#ff7821', '970 – 984', 'Внеплановая замена рельсов', -2, 8],
  ['schedule', 0, 1, '#16ad65', '932 – 948', 'График движения · 14:10 – 14:35', 0, 1],
  ['incidents', 10, 11, '#e21a1a', '985 – 991', 'Аварийный участок', 0, 36],
].map(([layer, start, end, color, kilometer, description, from, until, speed]) => ({
  layer, color, kilometer, description, from, until, speed, start, end,
  name: stations[start].name + ' — ' + stations[end].name,
  positions: sectionPositions(start, end),
}));

export const trackSections = railway.sections.map(({ start, end, positions }) => ({
  name: stations[start].name + ' – ' + stations[end].name,
  positions,
  restriction: restrictions.find(item => item.start === start && item.end === end),
}));

export const objects = [
  ['bases', 'base', 'База ВП Тольятти', 53.51, 49.24],
  ['bases', 'base', 'База ВП Самара', 53.23, 50.07],
  ['bases', 'base', 'База ВП Кинель', 53.16, 50.67],
  ['bridges', 'bridge', 'Мост через Самару', 53.1555349, 50.0954853],
  ['bridges', 'bridge', 'Мост через Чапаевку', 53.0579641, 49.8238211],
  ['lines', 'powerline', 'ЛЭП Курумоч', 53.38, 50.027],
  ['lines', 'powerline', 'ЛЭП Смышляевка', 53.236, 50.51],
  ['gaz', 'gazline', 'Газопровод Кинель', 53.31, 50.79],
  ['oil', 'pipeline', 'Нефтепровод Новокуйбышевск', 53.054, 49.98],
  ['mounds', 'embankment', 'Насыпь у станции Жигулёвское Море', 53.475, 49.69],
].map(([layer, type, name, lat, lon]) => ({
  id: name, layer, type, name, centroid: { lat, lon },
}));

export const demoIncidents = [{
  id: 'demo-142',
  number: '2026-0142',
  point: [52.973647, 49.4748795],
  type: 'Сход подвижного состава',
  location: 'Новокуйбышевская – Безенчук',
  kilometer: '1047 км 3 пк',
  occurredAt: '2026-11-29T14:05',
  track: '1 главный',
  derailedWagons: 6,
  dangerousCargo: false,
  equipment: ['Кран от 150 т', 'тягач'],
}, {
  id: 'demo-chapaevsk',
  number: '2026-0141',
  occurredAt: '2026-11-29T13:40',
  point: [53.008254, 49.7349851],
  type: 'Повреждение пути',
  location: 'Чапаевск',
  kilometer: '987 км',
  description: 'Движение временно приостановлено',
}];

const normalize = value => value.toLowerCase().replaceAll('ё', 'е');

const pointAlongTrack = (positions, fraction) => {
  const lengths = positions.slice(1).map(([lat, lon], i) => {
    const [prevLat, prevLon] = positions[i];
    return Math.hypot(lat - prevLat, (lon - prevLon) * Math.cos(lat * Math.PI / 180));
  });
  let remaining = fraction * lengths.reduce((total, length) => total + length, 0);
  for (const [i, length] of lengths.entries()) {
    if (remaining <= length) {
      return positions[i].map((value, axis) => value + (positions[i + 1][axis] - value) * remaining / length);
    }
    remaining -= length;
  }
  return positions.at(-1);
};

export const searchObjects = (query) => {
  const term = normalize(query.trim());
  const km = Number(term.replace(/\s*км$/, ''));
  const matches = [...stations, ...objects].filter(item => normalize(item.name).includes(term));
  const section = restrictions.find(({ kilometer }) => {
    const [start, end] = kilometer.split(' – ').map(Number);
    return km >= start && km <= end;
  });

  if (section) {
    const [start, end] = section.kilometer.split(' – ').map(Number);
    const [lat, lon] = pointAlongTrack(section.positions, (km - start) / (end - start));
    matches.push({
      ...section, id: section.name, type: 'rail',
      centroid: { lat, lon },
    });
  }

  return matches;
};
