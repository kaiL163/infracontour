import { localStamp } from '../utils/time';
import { useState } from 'react';
import { Chip, Heading, Table } from '../component/Workspace';
import { read } from '../utils/demo';
import { loadIncidents } from '../utils/incidents';
import baseIcon from '../images/icon/base-vp.svg';
import './dashboard.scss';

const categories = ['Ограничения скорости', '«Окна»', 'Плановые ремонты', 'Внеплановые ремонты', 'Занятость графиком, перегоны', 'Аварийные события'];
const colors = ['#e5ac00', '#925cff', '#3385ff', '#ff7821', '#16ad65', '#e21a1a'];
const bases = ['Самара', 'Кинель', 'Сызрань', 'Тольятти', 'Похвистнево'];
const decisions = [
  ['2026-0142', 'Сценарий 1: ВП-1 Самара', 'Петров П. П.', '2026-11-29T14:12:00+04:00', 'В работе'],
  ['2026-0139', 'Сценарий 2: ВП-2 Кинель + ВП-1 Самара', 'Петров П. П.', '2026-11-27T03:40:00+04:00', 'Закрыт'],
  ['2026-0137', 'Сценарий 1: ВП-3 Сызрань', 'Сидорова А. В.', '2026-11-25T19:05:00+04:00', 'Закрыт'],
];

export const Dashboard = () => {
  const [region, setRegion] = useState('Куйбышевская дорога');
  const [days, setDays] = useState(7);
  const local = region === 'Самарский участок';
  const values = (local ? [62, 38, 22, 16, 29, 2] : [148, 96, 61, 23, 78, 6])
    .map(value => Math.round(value * (days === 1 ? 0.62 : days === 7 ? 1 : 1.45)));
  const metrics = [
    ['Активные инциденты', (local ? 1 : 3) + loadIncidents().length, '+1 за сутки', 'red'],
    ['Действующие ограничения', values.reduce((a, b) => a + b), '6 видов', ''],
    ['ВП в готовности', local ? '2 из 3' : '9 из 11', local ? '1 на выезде' : '2 на выезде', 'orange'],
    ['Среднее время расчёта', days === 1 ? '7,9 с' : days === 7 ? '8,4 с' : '9,2 с', 'норматив до 60 с', 'green'],
  ];
  const approved = read('decisions', []).filter(entry => entry.status === 'Утверждён')
    .map(entry => [entry.number, entry.title, entry.author, entry.time, 'В работе']);
  const rows = [...approved, ...decisions.slice(0, days === 1 ? 1 : 3)].filter(row => !local || row[1].includes('Самара'));

  return (
    <div className="workspace dashboard">
      <Heading title="Панель показателей" subtitle={'Обновлено ' + localStamp('2026-11-29T14:20:00+04:00') + ' · демоданные v14'}>
        <select aria-label="Дорога" value={region} onChange={event => setRegion(event.target.value)}>
          <option>Куйбышевская дорога</option><option>Самарский участок</option>
        </select>
        <select aria-label="Период" value={days} onChange={event => setDays(Number(event.target.value))}>
          <option value="1">За сутки</option><option value="7">За 7 дней</option><option value="30">За 30 дней</option>
        </select>
      </Heading>
      <div className="metrics">
        {metrics.map(([title, value, note, tone]) => (
          <section className="panel" key={title}>
            <strong className="muted">{title}</strong><b>{value}</b><Chip tone={tone}>{note}</Chip>
          </section>
        ))}
      </div>
      <div className="columns">
        <section className="panel">
          <h2>Действующие ограничения по видам</h2>
          {categories.map((name, i) => (
            <div className="plot" key={name}>
              <span>{name}</span>
              <progress max={Math.max(...values) * 1.02} value={values[i]} style={{ '--color': colors[i] }} />
              <strong>{values[i]}</strong>
            </div>
          ))}
        </section>
        <section className="panel">
          <h2>Готовность ВП</h2>
          {bases.slice(0, local ? 3 : 5).map((base, i) => (
            <div className="row" key={base}>
              <img src={baseIcon} width="26" height="26" alt="" />
              <div><strong>ВП-{i + 1}</strong><small>База {base}</small></div>
              {i === 0 ? <Chip tone="orange">На выезде</Chip> : i === 4 ? <Chip>Плановый ремонт</Chip> : <Chip tone="green">Готов</Chip>}
            </div>
          ))}
        </section>
      </div>
      <section className="panel">
        <h2>Последние утверждённые решения</h2>
        <Table headings={['Инцидент', 'Решение', 'Утвердил', 'Время', 'Статус']}>
          {rows.map(([number, title, author, time, status], i) => (
            <tr key={i}>
              <td><strong>№ {number}</strong></td><td className="wrap">{title}</td><td>{author}</td><td>{localStamp(time)}</td>
              <td><Chip tone={status === 'В работе' ? 'green' : ''}>{status}</Chip></td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  );
};
