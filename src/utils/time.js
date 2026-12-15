import { useEffect, useState } from 'react';

export const localMinute = date => {
  const local = date.getTime() - date.getTimezoneOffset() * 60000;
  return new Date(local).toISOString().slice(0, 16);
};

export function useMinute() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer;
    const update = () => {
      clearTimeout(timer);
      setNow(new Date());
      timer = setTimeout(update, 60000 - Date.now() % 60000);
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return now;
}

export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export const localStamp = value => {
  if (!value) return '—';
  if (typeof value === 'string' && !/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  }).replace(',', '');
};

export const offsetHours = (date, hours) => new Date(date.getTime() + hours * 3600000);
