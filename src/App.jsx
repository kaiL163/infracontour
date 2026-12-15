import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { menuFor } from './sections';
import { accounts, access, logAction, read, save, Session, stamp } from './utils/demo';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import { Section } from './pages/Section';
import { Incidents } from './pages/Incidents';
import { Scenarios, Comparison } from './pages/Scenarios';
import { Dashboard } from './pages/Dashboard';
import { ImportData } from './pages/ImportData';
import { Weights } from './pages/Weights';
import { Users, Audit } from './pages/Administration';
import './styles/workspace.scss';

const pages = {
  '/incidents': Incidents,
  '/dashboard': Dashboard,
  '/import': ImportData,
  '/weights': Weights,
  '/users': Users,
  '/audit': Audit,
};

const sessionKey = 'infrakontur-login';

function App() {
  const navigate = useNavigate();
  const [login, setLogin] = useState(() => sessionStorage.getItem(sessionKey));
  const users = read('users', accounts);
  const user = users.find(item => item.login === login && item.status === 'Активен');

  const enter = account => {
    sessionStorage.setItem(sessionKey, account.login);
    save('users', users.map(item => item.login === account.login ? { ...item, last: stamp() } : item));
    logAction(account, 'Вход в систему', '—', account.role);
    setLogin(account.login);
    navigate('/', { replace: true });
  };

  const logout = () => {
    sessionStorage.removeItem(sessionKey);
    setLogin(null);
    navigate('/login', { replace: true });
  };

  if (!user) return (
    <Routes>
      <Route path="/login" element={<Auth users={users} onLogin={enter} />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );

  const permissions = access(user.role);
  return (
    <Session.Provider value={{ user, logout, ...permissions }}>
      <Routes>
        <Route path="/login" element={<Auth users={users} onLogin={enter} />} />
        <Route path="/" element={<Home />} />
        <Route path="/incidents/scenarios" element={<Scenarios />} />
        <Route element={<Section />}>
          {menuFor(user.role).filter(item => item.path !== '/').map(({ path }) => {
            const Page = pages[path];
            return <Route key={path} path={path} element={<Page />} />;
          })}
          {permissions.compare && <Route path="/incidents/compare" element={<Comparison />} />}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Session.Provider>
  );
}

export default App;
