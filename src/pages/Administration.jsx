import { localStamp } from '../utils/time';
import { useRef, useState } from 'react';
import { Chip, Heading, Filter, Table } from '../component/Workspace';
import { useSession, accounts, roles, logAction, read, useStored, downloadCSV } from '../utils/demo';

export const Users = () => {
  const { user } = useSession();
  const [users, update] = useStored('users', accounts);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const filtered = users.filter(item => (!role || role === item.role) && (!status || status === item.status) &&
    (item.name + ' ' + item.login).toLowerCase().includes(search.toLowerCase().trim()));

  const open = item => {
    dialog.current.querySelector('form').reset();
    setEditing(item);
    setError('');
    dialog.current.showModal();
  };

  const submit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const name = data.name.trim().replace(/\s+/g, ' ');
    const login = editing?.login || data.login.trim().toLowerCase();
    if (!name || !login) return setError('Заполните ФИО и логин.');
    if (!editing && users.some(item => item.login === login)) return setError('Этот логин уже занят.');
    const next = { status: 'Активен', last: '—', ...editing, login, name, role: data.role };
    update(editing ? users.map(item => item.login === login ? next : item) : [next, ...users]);
    logAction(user, editing ? 'Изменение пользователя' : 'Создание пользователя', login, next.role);
    dialog.current.close();
    event.currentTarget.reset();
  };

  const toggle = item => {
    const next = item.status === 'Активен' ? 'Заблокирован' : 'Активен';
    update(users.map(row => row.login === item.login ? { ...row, status: next } : row));
    logAction(user, 'Изменение статуса', item.login, next);
  };

  return (
    <div className="workspace">
      <Heading title="Пользователи" subtitle="4 роли: диспетчер, аналитик, руководитель, администратор">
        <button className="primary" onClick={() => open(null)}>+ Добавить пользователя</button>
      </Heading>
      <div className="tools">
        <input type="search" aria-label="Поиск пользователей" placeholder="Поиск по ФИО или логину" value={search} onChange={event => setSearch(event.target.value)} />
        <Filter title="Все роли" options={roles} value={role} onChange={setRole} />
        <Filter title="Все статусы" options={['Активен', 'Заблокирован', 'Отключён']} value={status} onChange={setStatus} />
      </div>
      <section className="panel">
        <Table headings={['ФИО', 'Логин', 'Роль', 'Последний вход', 'Статус', '']}>
          {filtered.map(item => (
            <tr key={item.login}>
              <td><strong>{item.name}</strong></td>
              <td className="muted">{item.login}</td>
              <td><Chip>{item.role}</Chip></td>
              <td>{localStamp(item.last)}</td>
              <td><Chip tone={item.status === 'Активен' ? 'green' : item.status === 'Заблокирован' ? 'red' : ''}>{item.status}</Chip></td>
              <td>{item.login !== user.login && (
                <div className="line">
                  <button className="bare" onClick={() => open(item)}>Изменить</button>
                  <button className="bare" onClick={() => toggle(item)}>
                    {item.status === 'Активен' ? 'Заблокировать' : item.status === 'Заблокирован' ? 'Разблокировать' : 'Включить'}
                  </button>
                </div>
              )}</td>
            </tr>
          ))}
        </Table>
        {!filtered.length && <p>Пользователи не найдены.</p>}
      </section>
      <div className="note">Демо-аккаунты хранятся в этом браузере. Для входа по логину используйте общий пароль demo26.</div>
      <dialog ref={dialog}>
        <form className="stack" key={editing?.login || 'new'} onSubmit={submit}>
          <h2>{editing ? 'Изменить пользователя' : 'Новый пользователь'}</h2>
          <label>ФИО<input name="name" required maxLength={100} defaultValue={editing?.name} /></label>
          <label>Логин<input name="login" required maxLength={40} readOnly={!!editing} defaultValue={editing?.login} /></label>
          <label>Роль<select name="role" defaultValue={editing?.role}>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button type="button" onClick={() => dialog.current.close()}>Отмена</button>
            <button className="primary">Сохранить</button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

const history = [
  ['2026-11-29T14:12:00+04:00', 'Петров П. П.', 'Утверждение решения', '№ 2026-0142', 'Сценарий 1, комментарий добавлен'],
  ['2026-11-29T14:07:00+04:00', 'Иванов И. И.', 'Расчёт сценариев', '№ 2026-0142', '12 сценариев за 8,4 с, данные v14, «Базовый v2»'],
  ['2026-11-29T14:05:00+04:00', 'Иванов И. И.', 'Создание инцидента', '№ 2026-0142', 'Новокуйбышевская – Безенчук, 1047 км'],
  ['2026-11-29T13:55:00+04:00', 'Админ', 'Вход в систему', '—', 'Администратор'],
  ['2026-11-28T22:47:00+04:00', 'Кузнецов О. С.', 'Блокировка входа', 'kuznetsov.o', '5 неудачных попыток подряд'],
  ['2026-11-25T10:12:00+04:00', 'Сидорова А. В.', 'Импорт данных', 'Ограничения скорости', 'v14, +1 830 записей, ошибок 0'],
  ['2026-11-20T16:40:00+04:00', 'Сидорова А. В.', 'Изменение весов', 'Профиль «Базовый v2»', 'К3 изменён с 0,15 до 0,20'],
  ['2026-11-18T09:40:00+04:00', 'Сидорова А. В.', 'Откат версии данных', 'Ограничения скорости', 'v13 → v12, затем повторная загрузка'],
];

const headings = ['Время', 'Пользователь', 'Действие', 'Объект', 'Подробности'];
const tones = { 'Утверждение решения': 'green', 'Расчёт сценариев': 'blue', 'Импорт данных': 'blue', 'Блокировка входа': 'red', 'Изменение весов': 'orange', 'Откат версии данных': 'orange' };

export const Audit = () => {
  const { admin } = useSession();
  const [rows] = useState(() => [...read('audit', []), ...history].map(([time, user, action, object, detail, iso]) =>
    [localStamp(iso || time), user, action, object, detail, iso || time]
  ));
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const change = (key, value) => {
    setPage(0);
    setFilters({ ...filters, [key]: value });
  };
  const filtered = rows.filter(([time, user, action, , , iso]) => {
    const date = iso ? new Date(iso).toLocaleDateString('sv-SE') : '2026-' + time.slice(3, 5) + '-' + time.slice(0, 2);
    return (!filters.user || user === filters.user) && (!filters.action || action === filters.action) &&
      (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to);
  });
  const visible = filtered.slice(page * 8, page * 8 + 8);

  return (
    <div className="workspace">
      <Heading title="Журнал аудита" subtitle="Записи журнала нельзя изменять или удалять">
        {admin && <button onClick={() => downloadCSV('audit', [headings, ...filtered.map(row => row.slice(0, 5))])}>Экспорт CSV</button>}
      </Heading>
      <div className="tools">
        <Filter title="Все пользователи" options={[...new Set(rows.map(row => row[1]))]} value={filters.user || ''} onChange={value => change('user', value)} />
        <Filter title="Все действия" options={[...new Set(rows.map(row => row[2]))]} value={filters.action || ''} onChange={value => change('action', value)} />
        <label>С<input type="date" value={filters.from || ''} onChange={event => change('from', event.target.value)} /></label>
        <label>По<input type="date" value={filters.to || ''} onChange={event => change('to', event.target.value)} /></label>
      </div>
      <section className="panel">
        <Table headings={headings}>
          {visible.map(([date, user, action, object, detail], i) => (
            <tr key={i}>
              <td className="muted">{date}</td><td><strong>{user}</strong></td>
              <td><Chip tone={tones[action]}>{action}</Chip></td><td className="wrap">{object}</td><td className="muted wrap">{detail}</td>
            </tr>
          ))}
        </Table>
        {!filtered.length && <p>Записей не найдено.</p>}
      </section>
      <footer className="bar">
        <small>Показано {visible.length} из {filtered.length} записей</small>
        <div className="actions">
          <button disabled={!page} onClick={() => setPage(page - 1)}>Назад</button>
          <button disabled={(page + 1) * 8 >= filtered.length} onClick={() => setPage(page + 1)}>Далее</button>
        </div>
      </footer>
    </div>
  );
};
