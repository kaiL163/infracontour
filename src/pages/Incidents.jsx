import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MapView from '../component/Map';
import { demoIncidents, restrictions } from '../utils/mapDemo';
import { loadIncidents } from '../utils/incidents';
import plannedIcon from '../images/icon/planned-repair.svg';
import windowIcon from '../images/icon/maintenance-window.svg';
import speedIcon from '../images/icon/speed-limit.svg';
import style from './Incidents.module.scss';

const author = 'Иванов И. И., диспетчер';
const examples = [
  ['ВП-1 Самара', '1 ч 50 мин', '6 ч 20 мин'],
  ['ВП-1 Самара + ВП-3 Сызрань', '1 ч 50 мин', '4 ч 40 мин'],
  ['ВП-3 Сызрань', '2 ч 35 мин', '7 ч 05 мин'],
];

const nearby = [
  ['planned', plannedIcon, 'Плановый ремонт', 'до 30.11 08:00'],
  ['windows', windowIcon, '«Окно»', '29.11 16:00–19:00'],
  ['speed', speedIcon, 'Ограничение скорости 40 км/ч', 'км 1012–1015'],
];

const formatTime = (value) => value
  ? new Date(value).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).replace(',', '')
  : '—';

const IncidentCard = ({ incident, selector }) => {
  const dialog = useRef(null);
  const [runs, setRuns] = useState([]);
  const sample = incident.id === 'demo-142';
  const date = formatTime(incident.occurredAt);
  const track = incident.track?.endsWith('главный') ? incident.track + ' путь' : incident.track;
  const rows = [
    ['Вид', incident.type],
    ['Место', [incident.kilometer || incident.location, track].filter(Boolean).join(', ')],
    ['Время события', date],
    ['Сошедших вагонов', incident.derailedWagons ?? '—'],
    ['Опасный груз', incident.dangerousCargo == null ? '—' : incident.dangerousCargo ? 'Да' : 'Нет'],
    ['Требуемая техника', incident.equipment?.join(', ') || '—'],
    ['Создал', author],
  ];

  const localRestrictions = nearby.flatMap(([layer, icon, title, detail]) => {
    const route = restrictions.find(item => item.layer === layer);
    const inZone = incident.point && route.positions.some(([lat, lon]) =>
      Math.hypot(lat - incident.point[0], (lon - incident.point[1]) * 0.6) < 0.5
    );
    return sample || inZone ? [{ layer, icon, title, detail, name: route.name }] : [];
  });

  const history = [
    ...runs,
    ...(sample ? [
      ['29.11 14:07', 'Расчёт № 3', '12 сценариев за 8,4 с, профиль весов «Базовый v2»', 'Готов'],
      ['29.11 14:06', 'Расчёт № 2', 'Отменён пользователем', 'Отменён'],
    ] : []),
    [formatTime(incident.createdAt || incident.occurredAt).replace(/\.\d{4}/, ''), 'Инцидент создан', author, 'Создан'],
  ];

  const recalculate = () => {
    const time = formatTime(new Date()).replace(/\.\d{4}/, '');
    setRuns([[time, 'Деморасчёт № ' + (runs.length + (sample ? 4 : 1)), 'Три примера из макета', 'Готов'], ...runs]);
    dialog.current.showModal();
  };

  return (
    <article className={style.page}>
      <header className={style.header}>
        <div>
          <div className={style.heading}>
            <h1>Инцидент № {incident.number}</h1>
            {selector}
            <span className={style.status}>{runs.length ? 'Демосценарии' : sample ? 'Сценарии рассчитаны' : 'Создан'}</span>
          </div>
          <p>{incident.type} · {[incident.location, incident.kilometer].filter(Boolean).join(', ')} · {date}</p>
        </div>
        <div className={style.actions}>
          <button onClick={recalculate}>Рассчитать заново</button>
          <button onClick={() => dialog.current.showModal()}>Открыть сценарии</button>
        </div>
      </header>
      <div className={style.columns}>
        <div className={style.column}>
          <section>
            <h2>Параметры инцидента</h2>
            <dl>
              {rows.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            {incident.description && <p>{incident.description}</p>}
          </section>
          <section>
            <h2>Ограничения в зоне инцидента</h2>
            {localRestrictions.map(({ layer, icon, title, detail, name }) => (
              <div className={style.restriction} key={layer}>
                <img src={icon} width="30" height="30" alt="" />
                <div><strong>{title}</strong><small>{name}, {detail}</small></div>
              </div>
            ))}
            {!localRestrictions.length && <p>Нет данных об ограничениях в этой зоне.</p>}
          </section>
        </div>
        <div className={style.column}>
          {incident.point ? (
            <div className={style.map}><MapView preview={incident} /></div>
          ) : (
            <section>Место указано вручную. Координаты не выбраны.</section>
          )}
          <section>
            <h2>История расчётов и решений</h2>
            {history.map(([time, title, detail, status]) => (
              <div className={style.entry} key={title}>
                <time>{time}</time>
                <div><strong>{title}</strong><small>{detail}</small></div>
                <span className={status === 'Готов' ? style.status : style.neutral}>{status}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
      <dialog ref={dialog}>
        <h2>Сценарии задействования ВП</h2>
        <p>Примеры из макета. Расчёт по данным инцидента пока недоступен.</p>
        {examples.map(([name, arrival, duration]) => (
          <div className={style.restriction} key={name}>
            <div><strong>{name}</strong><small>Прибытие через {arrival} · Восстановление за {duration}</small></div>
          </div>
        ))}
        <button onClick={() => dialog.current.close()}>Закрыть</button>
      </dialog>
    </article>
  );
};

export const Incidents = () => {
  const [params, setParams] = useSearchParams();
  const [saved] = useState(loadIncidents);
  const items = [...saved.map((item, index) => ({
    ...item, number: (item.occurredAt || item.createdAt || '2026').slice(0, 4) + '-' + String(143 + index).padStart(4, '0'),
  })).reverse(), ...demoIncidents];
  const selected = items.find(item => item.id === params.get('id')) || items[0];

  return (
    <IncidentCard key={selected.id} incident={selected} selector={
      <select title="Выбрать инцидент" aria-label="Выбрать инцидент" value={selected.id} onChange={event => setParams({ id: event.target.value })}>
        {items.map(item => <option key={item.id} value={item.id}>№ {item.number} · {item.location}</option>)}
      </select>
    } />
  );
};
