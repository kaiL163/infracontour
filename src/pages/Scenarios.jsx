import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Chip, Heading, Table } from '../component/Workspace';
import MapView from '../component/Map';
import { read, save, logAction, useSession, stamp, shortName } from '../utils/demo';
import { criteria, decimal } from '../utils/criteria';
import { allIncidents, duration, rank, routeToPoint, settings } from '../utils/scenarios';
import plannedIcon from '../images/icon/planned-repair.svg';
import bridgeIcon from '../images/icon/sidebar-bridge.svg';
import windowIcon from '../images/icon/maintenance-window.svg';
import './scenarios.scss';

function useScenario() {
  const [params, setParams] = useSearchParams();
  const items = useMemo(allIncidents, []);
  const incident = items.find(item => item.id === params.get('id')) || items[0];
  const submission = read('decisions', []).find(item => item.id === incident.id);
  const pending = submission?.status === 'На утверждении' ? submission : null;
  const snapshot = params.has('review') && pending ? pending.snapshot : read('runs-' + incident.id, [])[0] || settings();
  const list = rank(snapshot.profile);
  const selected = list.find(item => item.id === Number(params.get('selected'))) || list[0];
  const ids = params.has('ids') ? params.get('ids').split(',').map(Number) : list.slice(0, 3).map(item => item.id);
  const chosen = list.filter(item => ids.includes(item.id));
  const query = (choice = selected, group = chosen) => new URLSearchParams({
    ...(params.has('review') ? { review: 1 } : {}),
    id: incident.id, selected: choice.id, ids: group.map(item => item.id).join(','),
  });
  const choose = (choice, group) => setParams(query(choice, group), { replace: true });
  return { incident, snapshot, list, selected, chosen, choose, query, pending };
}

const measures = item => [
  duration(item.arrival), duration(item.duration), item.delay + ' п-ч',
  item.id <= 6 ? 'Низкий' : 'Средний', item.bases.length > 1 ? 'Восточный участок без ВП 6 ч' : 'Нет',
];

export const Scenarios = () => {
  const { incident, snapshot, list, selected, chosen, choose, query } = useScenario();
  const { compare, approve } = useSession();
  const navigate = useNavigate();
  const [more, setMore] = useState(false);
  const point = incident.point;
  const paths = useMemo(() => point && selected.bases.map(base => routeToPoint(base, point)), [point, selected.bases]);
  const toggle = item => choose(selected, chosen.includes(item) ? chosen.filter(other => other !== item) : [...chosen, item]);
  const show = group => navigate('/incidents/compare?' + query(group.includes(selected) ? selected : group[0], group));
  const repair = selected.bases.some(base => base !== 3);

  return (
    <div className="workspace scenarios">
      <section className="ranking panel">
        <Link to={'/incidents?id=' + incident.id}>← Инцидент № {incident.number}</Link>
        <h1>Сценарии задействования ВП</h1>
        <small>12 демосценариев · данные {snapshot.version} · веса «{snapshot.profile.name}»</small>
        {list.slice(0, more ? list.length : 6).map(item => (
          <div className={'option' + (item === selected ? ' current' : '')} key={item.id}>
            <button type="button" onClick={() => choose(item)} aria-pressed={item === selected}>
              <span className="rank">{item.id}</span>
              <span><strong>{item.name}</strong><small>{item.note}</small></span>
              <span className="score">{decimal(item.score)}<small>рейтинг</small></span>
              <span className="stats">
                {['Прибытие', 'Восстановление', 'Задержки'].map((label, i) => (
                  <span key={label}><small>{label}</small>{measures(item)[i]}</span>
                ))}
              </span>
            </button>
            {compare && <input type="checkbox" aria-label={'Сравнить сценарий ' + item.id} checked={chosen.includes(item)} onChange={() => toggle(item)} />}
          </div>
        ))}
        <button className="bare" onClick={() => setMore(!more)}>{more ? 'Свернуть список' : 'Показать ещё 6 сценариев'}</button>
      </section>
      <div className="scenario-map">
        {point ? <MapView key={selected.id} preview={{ point, name: selected.name }} paths={paths} /> :
          <div className="panel">Координаты инцидента не указаны. Маршрут недоступен.</div>}
      </div>
      <section className="details panel">
        <div className="bar">
          <div><h2>Сценарий {selected.id}</h2><p>{selected.name}, отправление {selected.departure}</p></div>
          <div className="score">{decimal(selected.score)}<small>рейтинг</small></div>
        </div>
        <h3>Вклад критериев в рейтинг</h3>
        {criteria.map(([title], i) => (
          <div key={title}>
            <div className="bar">
              <span>{title} · {measures(selected)[i]}</span>
              <strong>+{decimal(selected.points[i])} из {decimal(snapshot.profile.values[i])}</strong>
            </div>
            <progress max={snapshot.profile.values[i] || 1} value={selected.points[i]} />
          </div>
        ))}
        <h3>Учтённые ограничения</h3>
        {[
          [plannedIcon, 'Плановый ремонт, Кряж – Новокуйбышевская', repair ? 'Скорость 25 км/ч, +18 мин к времени хода' : 'Не на маршруте'],
          [bridgeIcon, 'Мост через Волгу, 1043 км', 'Габарит и нагрузка допускают проход ВП'],
          [windowIcon, '«Окно» Безымянка – Смышляевка', selected.bases.includes(2) ? 'Ожидание 40 минут' : 'Не на маршруте, не влияет'],
        ].map(([icon, title, note]) => (
          <div key={title} className="constraint"><img width="28" height="28" src={icon} alt="" /><div><b>{title}</b><small>{note}</small></div></div>
        ))}
        <div className="note">
          <strong>Почему не другие варианты</strong>
          <small>{selected === list[0] ? 'Лучший суммарный рейтинг с учётом текущих весов критериев.' :
            'Разница с лидером по взвешенной сумме критериев — ' + decimal(list[0].score - selected.score) + '.'} Маршрут и оценки демонстрационные.</small>
        </div>
        {compare && (
          <div className="actions">
            <button disabled={chosen.length < 2} onClick={() => show(chosen)}>Сравнить ({chosen.length})</button>
            <button className="primary" onClick={() => show([selected])}>{approve ? 'К утверждению' : 'К отправке'}</button>
          </div>
        )}
      </section>
    </div>
  );
};

const labels = ['Восстановительные поезда', 'Отправление', ...criteria.map(item => item[0]), 'Ограничения на маршруте'];
const figures = item => [item.arrival, item.duration, item.delay, item.id <= 6 ? 0 : 1, item.bases.length];

export const Comparison = () => {
  const { incident, snapshot, list, selected, chosen, choose, query, pending } = useScenario();
  const { user, approve } = useSession();
  const [comment, setComment] = useState('');
  const navigate = useNavigate();
  const group = chosen.length ? chosen : [selected];
  const current = group.includes(selected) ? selected : group[0];

  const decide = rejected => {
    const status = rejected ? 'Отклонены' : approve ? 'Утверждён' : 'На утверждении';
    const title = rejected ? 'Все сценарии отклонены' : 'Сценарий ' + current.id + ': ' + current.name;
    const record = {
      id: incident.id, number: incident.number, title, status, comment: comment.trim(),
      author: shortName(user), time: stamp(), snapshot, selected: current.id, ids: group.map(item => item.id),
    };
    save('decisions', [record, ...read('decisions', [])]);
    logAction(user, rejected ? 'Отклонение решения' : approve ? 'Утверждение решения' : 'Отправка на утверждение', '№ ' + incident.number, title);
    navigate('/incidents?id=' + incident.id);
  };

  return (
    <div className="workspace comparison">
      <Heading title="Сравнение сценариев">
        <select aria-label="Добавить сценарий" value="" disabled={group.length === list.length} onChange={event => {
          const item = list.find(row => row.id === Number(event.target.value));
          choose(current, [...group, item]);
        }}>
          <option value="" disabled>Добавить сценарий</option>
          {list.filter(item => !group.includes(item)).map(item => <option value={item.id} key={item.id}>№ {item.id} · {item.name}</option>)}
        </select>
      </Heading>
      <Link to={'/incidents/scenarios?' + query(current, group)}>← Сценарии инцидента № {incident.number}</Link>
      {pending && <div className="note">На утверждении · {pending.author} · {pending.title}{pending.comment && ' · ' + pending.comment}</div>}
      <section className="panel">
        <Table headings={['Критерий', ...group.map(item => (
          <button key={item.id} className="bare" aria-pressed={current === item} onClick={() => choose(item, group)}>
            Сценарий {item.id}<small>рейтинг {decimal(item.score)}</small>
          </button>
        ))]}>
          {labels.map((label, i) => (
            <tr key={label}>
              <td className="muted"><strong>{label}</strong></td>
              {group.map(item => {
                const best = i >= 2 && i <= 6 && figures(item)[i - 2] === Math.min(...group.map(x => figures(x)[i - 2]));
                const values = [item.name, item.departure, ...measures(item), item.bases.every(base => base === 3) ? 'Нет' : 'Ремонт Кряж, +18 мин'];
                return (
                  <td key={item.id} className={current === item ? 'chosen' : ''}>
                    <button className="bare" onClick={() => choose(item, group)}>{values[i]} {best && <Chip tone="green">лучший</Chip>}</button>
                  </td>
                );
              })}
            </tr>
          ))}
        </Table>
      </section>
      <section className="panel decision">
        <div>
          <label>Комментарий к решению<textarea rows="3" maxLength={1000} value={comment} onChange={event => setComment(event.target.value)} /></label>
          <small>Выберите сценарий нажатием на столбец. Деморешение сохраняется в этом браузере вместе с версией данных и весами.</small>
        </div>
        <div className="actions">
          {approve && <button onClick={() => decide(true)}>Отклонить все</button>}
          <button className="primary" onClick={() => decide(false)}>
            {approve ? 'Утвердить сценарий ' + current.id : 'Отправить на утверждение'}
          </button>
        </div>
      </section>
    </div>
  );
};
