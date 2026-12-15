import { localStamp } from '../utils/time';
import { useState, useRef } from 'react';
import { criteria, profiles, decimal } from '../utils/criteria';
import { useSession, logAction, shortName, stamp, useStored } from '../utils/demo';
import { Chip, Heading, Table } from '../component/Workspace';
import './weights.scss';

const defaults = [
  ['Сход 1–3 вагонов', '3 ч 00 мин', '2 ч 30 мин', '0,70'],
  ['Сход 4–8 вагонов', '5 ч 30 мин', '4 ч 30 мин', '0,65'],
  ['Сход локомотива', '—', '5 ч 00 мин', '0,70'],
  ['Повреждение пути', '4 ч 00 мин', '4 ч 00 мин', '0,60'],
  ['Повреждение контактной сети', '3 ч 30 мин', '3 ч 30 мин', '0,75'],
];
const columns = ['Вид инцидента', 'Без крана', 'С краном 150 т', 'Два ВП, коэф.'];

export const Weights = () => {
  const { user } = useSession();
  const [list, setList] = useStored('profiles', profiles);
  const [active, setActive] = useStored('active-profile', 0);
  const [norms, setNorms] = useStored('norms', defaults);
  const [selected, setSelected] = useState(active);
  const [values, setValues] = useState(list[selected].values);
  const [notice, setNotice] = useState('');
  const [edit, setEdit] = useState(-1);
  const dialog = useRef(null);
  const copy = useRef(null);
  const total = values.reduce((a, b) => a + b, 0);

  const choose = index => {
    setSelected(index);
    setValues(list[index].values);
    setNotice('');
  };

  const save = name => {
    const next = { name, values, time: stamp(), note: shortName(user) };
    const index = name === list[selected].name ? selected : list.length;
    const updated = [...list];
    updated[index] = next;
    setList(updated);
    setSelected(index);
    setNotice('Профиль «' + name + '» сохранён.');
    logAction(user, 'Изменение весов', name, values.map(decimal).join(' · '));
  };

  const saveCopy = event => {
    event.preventDefault();
    const input = event.currentTarget.elements.profile;
    const name = input.value.trim();
    if (!name || list.some(item => item.name === name)) {
      input.setCustomValidity('Введите уникальное название');
      input.reportValidity();
      return;
    }
    save(name);
    copy.current.close();
    event.currentTarget.reset();
  };

  const saveNorm = event => {
    event.preventDefault();
    const row = Array.from(new FormData(event.currentTarget).values(), value => value.trim());
    const next = [...norms];
    next[edit] = row;
    setNorms(next);
    dialog.current.close();
    logAction(user, 'Изменение норматива', row[0], row.slice(1).join(' · '));
  };

  const open = index => {
    setEdit(index);
    dialog.current.showModal();
  };

  return (
    <div className="workspace weights">
      <Heading title="Веса критериев и нормативы" subtitle="Изменения не затрагивают уже сохранённые расчёты">
        <select aria-label="Профиль весов" value={selected} onChange={event => choose(Number(event.target.value))}>
          {list.map((p, i) => <option key={p.name} value={i}>Профиль «{p.name}»</option>)}
        </select>
        <button disabled={total !== 100} onClick={() => copy.current.showModal()}>Сохранить как новый</button>
        <button disabled={total !== 100} className="primary" onClick={() => save(list[selected].name)}>Сохранить</button>
      </Heading>
      {notice && <div className="note" role="status">{notice}</div>}
      <div className="columns">
        <section className="panel stack">
          <div className="bar"><h2>Веса критериев</h2><Chip tone={total === 100 ? 'green' : 'red'}>Сумма {decimal(total)}</Chip></div>
          {criteria.map(([label, hint], i) => (
            <div key={label}>
              <div className="bar">
                <div><h3>{label}</h3><small>{hint}</small></div>
                <output>{decimal(values[i])}</output>
              </div>
              <input aria-label={label} type="range" min="0" max="40" value={values[i]} onChange={event => {
                setNotice('');
                setValues(values.map((value, j) => i === j ? Number(event.target.value) : value));
              }} />
            </div>
          ))}
          {total !== 100 && <p className="error">Для сохранения сумма весов должна быть равна 1,00.</p>}
        </section>
        <div className="stack">
          <section className="panel">
            <div className="bar">
              <h2>Нормативы времени работ</h2>
              <button className="bare" onClick={() => open(norms.length)}>+ Добавить вид</button>
            </div>
            <Table headings={columns}>
              {norms.map((row, i) => (
                <tr key={i}>
                  <td className="wrap"><button className="bare" onClick={() => open(i)}>{row[0]}</button></td>
                  {row.slice(1).map((value, j) => <td key={j}>{value}</td>)}
                </tr>
              ))}
            </Table>
          </section>
          <section className="panel">
            <h2>Профили весов</h2>
            {list.map((item, i) => (
              <div key={item.name} className="row">
                <div><strong>{item.name}</strong><small>{item.time && localStamp(item.time) + ' · '}{item.note}</small></div>
                {i === active ? <Chip tone="green">активный</Chip> : (
                  <button className="bare" onClick={() => {
                    setActive(i);
                    choose(i);
                    logAction(user, 'Смена профиля', item.name, 'Профиль активирован');
                  }}>Сделать активным</button>
                )}
              </div>
            ))}
          </section>
        </div>
      </div>
      <dialog ref={copy}>
        <form className="stack" onSubmit={saveCopy}>
          <label>Название профиля<input required name="profile" maxLength={50} onInput={event => event.target.setCustomValidity('')} /></label>
          <div className="actions"><button type="button" onClick={() => copy.current.close()}>Отмена</button><button className="primary">Сохранить</button></div>
        </form>
      </dialog>
      <dialog ref={dialog}>
        <form key={edit} className="stack" onSubmit={saveNorm}>
          <h2>Норматив времени работ</h2>
          {columns.map((label, i) => (
            <label key={label}>{label}<input required name={'field' + i} placeholder={defaults[0][i]}
              pattern={i === 3 ? '0[.,][0-9]{1,2}|1([.,]0{1,2})?' : undefined} defaultValue={norms[edit]?.[i]} /></label>
          ))}
          <div className="actions"><button type="button" onClick={() => dialog.current.close()}>Отмена</button><button className="primary">Сохранить</button></div>
        </form>
      </dialog>
    </div>
  );
};
