import { useState } from 'react';
import HeaderDrawer from '../component/HeaderDrawer/HeaderDrawer';
import style from './Section.module.scss';

export const Section = ({ name, children }) => {
  const [drawerType, setDrawerType] = useState('menu');

  return (
    <>
      <HeaderDrawer drawerType={drawerType} onChange={setDrawerType} />
      <main className={drawerType ? style.expanded : style.content}>
        {children || <h1>{name}</h1>}
      </main>
    </>
  );
};
