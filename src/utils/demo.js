import { createContext, useContext, useState } from 'react';

export const roles = ['Диспетчер', 'Аналитик', 'Руководитель', 'Администратор'];
export const Session = createContext(null);
export const useSession = () => useContext(Session);

export const accounts = [
  ['Иванов Иван Иванович', 'ivanov.i', 0, '2026-11-29T14:02:00+04:00'],
  ['Петров Пётр Петрович', 'petrov.p', 2, '2026-11-29T14:10:00+04:00'],
  ['Сидорова Анна Викторовна', 'sidorova.a', 1, '2026-11-29T09:31:00+04:00'],
  ['Кузнецов Олег Сергеевич', 'kuznetsov.o', 0, '2026-11-28T22:47:00+04:00', 'Заблокирован'],
  ['Морозова Елена Андреевна', 'morozova.e', 0, '2026-11-20T08:15:00+04:00', 'Отключён'],
  ['Администратор системы', 'admin', 3, '2026-11-29T13:55:00+04:00'],
].map(([name, login, role, last, status = 'Активен']) => ({ name, login, role: roles[role], last, status }));

export const shortName = ({ name, login }) => {
  if (login === 'admin') return 'Админ';
  const [surname, ...parts] = name.split(' ');
  return [surname, ...parts.map(part => part[0] + '.')].join(' ');
};

export const access = role => ({
  create: ['Диспетчер', 'Аналитик'].includes(role),
  approve: role === 'Руководитель',
  admin: role === 'Администратор',
  compare: role !== 'Администратор',
});

export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('infrakontur-' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const save = (key, value) => localStorage.setItem('infrakontur-' + key, JSON.stringify(value));

export function useStored(key, fallback) {
  const [data, setData] = useState(() => read(key, fallback));
  const update = value => {
    save(key, value);
    setData(value);
  };
  return [data, update];
}

export const stamp = () => new Date().toISOString();

export function logAction(user, action, object, detail) {
  const time = stamp();
  const entry = [time, shortName(user), action, object, detail, time];
  save('audit', [entry, ...read('audit', [])]);
}

export function downloadCSV(filename, rows) {
  const csv = rows.map(row => row.map(cell => {
    const value = String(cell ?? '');
    const safe = /^[=+@\-\t\r]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = filename + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
