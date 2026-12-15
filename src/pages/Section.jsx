import { Outlet, useLocation } from 'react-router-dom';
import HeaderDrawer from '../component/HeaderDrawer/HeaderDrawer';
import { useDrawer } from '../utils/useDrawer';
import style from './Section.module.scss';

export const Section = () => {
  const [drawerType, setDrawerType] = useDrawer();
  const location = useLocation();

  return (
    <>
      <HeaderDrawer drawerType={drawerType} onChange={setDrawerType} />
      <main key={location.pathname} className={drawerType ? style.expanded : style.content}>
        <Outlet />
      </main>
    </>
  );
};
