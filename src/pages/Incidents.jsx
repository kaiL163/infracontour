import { localStamp, offsetHours, zone } from '../utils/time';
import { useSession, read } from '../utils/demo';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MapView from '../component/Map';
import { restrictions } from '../utils/mapDemo';
import { allIncidents, calculate } from '../utils/scenarios';
import plannedIcon from '../images/icon/planned-repair.svg';
import windowIcon from '../images/icon/maintenance-window.svg';
import speedIcon from '../images/icon/speed-limit.svg';
import style from './Incidents.module.scss';

const author = 'Иванов И. И., диспетчер';
const nearby = [
  ['planned', plannedIcon, 'Плановый ремонт'],
  ['windows', windowIcon, '«Окно»'],
  ['speed', speedIcon, 'Ограничение скорости 40 км/ч', 'км 1012–1015'],
];

const formatTime = (value) => value
  ? new Date(value).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).replace(',', '')
  : '—';

const IncidentCard = ({ incident, selector }) => {
  const navigate = useNavigate();
  const { user, admin, approve } = useSession();
  const runs = read('runs-' + incident.id, []);
  const decisions = read('decisions', []).filter(entry => entry.id === incident.id);
  const open = () => navigate('/incidents/scenarios?id=' + incident.id);
  const sample = incident.id === 'demo-142';
  const pending = approve && decisions[0]?.status === 'На утверждении' ? decisions[0] : null;
  const review = () => navigate('/incidents/compare?' + new URLSearchParams({
    id: incident.id, selected: pending.selected, ids: pending.ids.join(','), review: 1,
  }));
  const date = formatTime(incident.occurredAt);
  const track = incident.track?.endsWith('главный') ? incident.track + ' путь' : incident.track;
  const rows = [
    ['Вид', incident.type],
    ['Место', [incident.kilometer || incident.location, track].filter(Boolean).join(', ')],
    ['Время события', date + ' · ' + zone()],
    ['Сошедших вагонов', incident.derailedWagons ?? '—'],
    ['Опасный груз', incident.dangerousCargo == null ? '—' : incident.dangerousCargo ? 'Да' : 'Нет'],
    ['Требуемая техника', incident.equipment?.join(', ') || '—'],
    ['Создал', incident.author || author],
  ];

  const localRestrictions = nearby.flatMap(([layer, icon, title, detail]) => {
    const route = restrictions.find(item => item.layer === layer);
    const inZone = incident.point && route.positions.some(([lat, lon]) =>
      Math.hypot(lat - incident.point[0], (lon - incident.point[1]) * 0.6) < 0.5
    );
    const origin = new Date(incident.createdAt || incident.occurredAt);
    const interval = hours => localStamp(offsetHours(origin, hours));
    const period = layer === 'planned' ? 'до ' + interval(route.until) : interval(route.from) + ' – ' + interval(route.until);
    return sample || inZone ? [{ layer, icon, title, detail: detail || period, name: route.name }] : [];
  });

  const history = [
    ...decisions.map(item => [localStamp(item.time), item.title, [item.author, item.comment].filter(Boolean).join(' · '), item.status]),
    ...runs.map((run, i) => [localStamp(run.time), 'Деморасчёт № ' + (runs.length - i + (sample ? 3 : 0)), run.author + ' · ' + run.profile.name, 'Готов']),
    ...(sample ? [
      [localStamp('2026-11-29T14:07:00+04:00'), 'Расчёт № 3', '12 сценариев за 8,4 с, профиль весов «Базовый v2»', 'Готов'],
      [localStamp('2026-11-29T14:06:00+04:00'), 'Расчёт № 2', 'Отменён пользователем', 'Отменён'],
    ] : []),
    [formatTime(incident.createdAt || incident.occurredAt).replace(/\.\d{4}/, ''), 'Инцидент создан', incident.author || author, 'Создан'],
  ];

  const recalculate = () => {
    calculate(incident, user);
    open();
  };

  return (
    <article className={style.page}>
      <header className={style.header}>
        <div>
          <div className={style.heading}>
            <h1>Инцидент № {incident.number}</h1>
            {selector}
            <span className={style.status}>{decisions[0]?.status || (runs.length ? 'Демосценарии' : sample ? 'Сценарии рассчитаны' : 'Создан')}</span>
          </div>
          <p>{incident.type} · {[incident.location, incident.kilometer].filter(Boolean).join(', ')} · {date}</p>
        </div>
        <div className={style.actions}>
          {!admin && <button onClick={recalculate}>Рассчитать заново</button>}
          <button onClick={open}>Открыть сценарии</button>
          {pending && <button onClick={review}>Рассмотреть решение</button>}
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
            {history.map(([time, title, detail, status], i) => (
              <div className={style.entry} key={i}>
                <time>{time}</time>
                <div><strong>{title}</strong><small>{detail}</small></div>
                <span className={status === 'Готов' ? style.status : style.neutral}>{status}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
};

export const Incidents = () => {
  const [params, setParams] = useSearchParams();
  const { approve } = useSession();
  const items = allIncidents();
  const decisions = read('decisions', []);
  const waiting = item => decisions.find(record => record.id === item.id)?.status === 'На утверждении';
  const selected = items.find(item => item.id === params.get('id')) || (approve && items.find(waiting)) || items[0];

  return (
    <IncidentCard key={selected.id} incident={selected} selector={
      <select title="Выбрать инцидент" aria-label="Выбрать инцидент" value={selected.id} onChange={event => setParams({ id: event.target.value })}>
        {items.map(item => <option key={item.id} value={item.id}>№ {item.number} · {item.location}{waiting(item) && ' · На утверждении'}</option>)}
      </select>
    } />
  );
};
