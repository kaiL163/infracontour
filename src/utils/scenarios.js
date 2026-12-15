import { read, save, logAction, stamp, shortName } from './demo';
import { profiles } from './criteria';
import { baseTracks, trackSections, demoIncidents } from './mapDemo';
import { loadIncidents } from './incidents';

export const allIncidents = () => [...loadIncidents().map((item, index) => ({
  ...item, number: (item.occurredAt || item.createdAt || '2026').slice(0, 4) + '-' + String(143 + index).padStart(4, '0'),
})).reverse(), ...demoIncidents];

const trains = ['ВП-1 Самара', 'ВП-2 Кинель', 'ВП-3 Сызрань', 'ВП-4 Тольятти'];

export const scenarios = [
  [[1], 'Отправление сразу, через Кряж с ограничением 25 км/ч', '14:30', 110, 380, 38, [27, 22, 17, 12, 8]],
  [[1, 3], 'Работа с двух сторон, восстановление быстрее', '14:30 и 14:45', 110, 280, 52, [27, 25, 13, 12, 4]],
  [[3], 'Через Октябрьск, без ограничений на маршруте', '14:45', 155, 425, 31, [19, 15, 20, 12, 8]],
  [[1], 'Отправление после окончания ремонта в 08:00', '08:00', 190, 460, 44, [16, 14, 16, 13, 10]],
  [[2], 'Через Самару, ожидание «окна» 40 мин', '14:50', 185, 455, 47, [16, 14, 14, 11, 8]],
  [[4], 'Объезд закрытия Курумоч – Самара', '14:40', 260, 530, 61, [12, 12, 12, 11, 8]],
  [[2, 3], 'Два поезда с разных сторон', '15:00 и 15:10', 180, 400, 68, [14, 16, 10, 9, 4]],
  [[3], 'Отправление после смены бригады', '16:00', 230, 500, 60, [11, 10, 12, 10, 8]],
  [[1, 2], 'Два поезда через Кряж', '16:15 и 16:40', 215, 425, 71, [12, 14, 9, 10, 4]],
  [[2], 'Отправление после снятия ограничений', '19:00', 395, 665, 83, [8, 8, 8, 12, 9]],
  [[4, 1], 'Усиление бригады из Тольятти', '17:00 и 17:20', 280, 510, 86, [10, 10, 7, 10, 4]],
  [[4], 'Перенос отправления на вечер', '20:00', 540, 810, 98, [5, 6, 6, 10, 8]],
].map(([bases, note, departure, arrival, duration, delay, points], index) => ({
  id: index + 1, name: bases.map(base => trains[base - 1]).join(' + '),
  note: note.replace(' в 08:00', ''),
  departure: departure.replace(/\d{2}:\d{2}/g, time =>
    new Date('2026-11-' + (time === '08:00' ? '30' : '29') + 'T' + time + ':00+04:00')
      .toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  ),
  arrival, duration, delay, points, bases,
}));

export const duration = minutes => Math.floor(minutes / 60) + ' ч ' + String(minutes % 60).padStart(2, '0') + ' мин';

export const settings = () => ({
  profile: read('profiles', profiles)[read('active-profile', 0)],
  version: read('versions', { current: 'v14' }).current,
});

export const calculate = (incident, user) => {
  const snapshot = { ...settings(), time: stamp(), author: shortName(user) };
  const key = 'runs-' + incident.id;
  save(key, [snapshot, ...read(key, [])]);
  logAction(user, 'Расчёт сценариев', '№ ' + incident.number, 'Демо · ' + snapshot.profile.name);
};

export function rank(profile) {
  return scenarios.map(item => {
    const points = item.points.map((value, i) => value * profile.values[i] / profiles[0].values[i]);
    return { ...item, points, score: points.reduce((a, b) => a + b, 0) };
  }).sort((a, b) => b.score - a.score);
}

const origins = ['Самара', 'Кинель', 'Октябрьск', 'Тольятти'];

export function routeToPoint(base, point) {
  const edges = new Map();
  let nearest, distance = Infinity;
  const connect = (a, b) => {
    const key = String(a);
    if (!edges.has(key)) edges.set(key, []);
    edges.get(key).push(b);
  };
  const station = origins[base - 1];
  const lead = baseTracks.find(track => track.station === station)?.positions;
  let origin = lead?.at(-1);
  for (const { positions, name } of trackSections) {
    if (!lead && name.endsWith(' – ' + station)) origin = positions.at(-1);
    positions.forEach((current, index) => {
      const d = Math.hypot(current[0] - point[0], (current[1] - point[1]) * 0.6);
      if (d < distance) {
        nearest = current;
        distance = d;
      }
      if (index) {
        connect(current, positions[index - 1]);
        connect(positions[index - 1], current);
      }
    });
  }
  const queue = [origin];
  const previous = new Map([[String(origin), null]]);
  for (const current of queue) {
    if (String(current) === String(nearest)) break;
    for (const next of edges.get(String(current))) {
      if (!previous.has(String(next))) {
        previous.set(String(next), current);
        queue.push(next);
      }
    }
  }
  const path = [];
  for (let node = nearest; node; node = previous.get(String(node))) path.push(node);
  return lead ? [...lead.slice(0, -1), ...path.reverse()] : path.reverse();
}
