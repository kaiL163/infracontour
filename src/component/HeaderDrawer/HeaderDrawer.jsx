import { NavLink } from 'react-router-dom';
import { sections } from '../../sections';
import Profile from '../Drawer/Profile';
import Brand from '../Brand/Brand';
import style from './HeaderDrawer.module.scss';

const HeaderDrawer = ({ drawerType, onChange, showLayers }) => {
  const isMenu = drawerType === 'menu';
  const isMarker = drawerType === 'marker';
  const label = isMarker ? 'Вернуться к слоям' : drawerType ? 'Закрыть панель' : 'Открыть меню';

  return (
    <>
      <div className={style.container}>
        <Brand compact />
        <button
          type="button"
          aria-label={label}
          aria-expanded={Boolean(drawerType)}
          onClick={() => onChange(isMarker ? 'header' : drawerType ? null : 'menu')}
          className={style.button}
        >
          <svg
            className={`${style.close} ${(drawerType && !isMarker) && style.close__active}`}
            width="38"
            height="39"
            viewBox="0 0 38 39"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M28.5 29L19 19.5M19 19.5L9.5 10M19 19.5L28.5 10M19 19.5L9.5 29"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <svg
            className={`${style.open} ${!drawerType && style.open__active}`}
            xmlns="http://www.w3.org/2000/svg"
            width="38"
            height="39"
            viewBox="0 0 38 39"
          >
            <path
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4.75 27.3502H33.25M4.75 19.4335H33.25M4.75 11.5168H33.25"
            />
          </svg>

          <svg
            className={`${style.back} ${isMarker && style.back__active}`}
            xmlns="http://www.w3.org/2000/svg"
            width="38"
            height="38"
            viewBox="0 0 24 24"
          >
            <path
              stroke="none"
              d="M21 11H6.414l5.293-5.293l-1.414-1.414L2.586 12l7.707 7.707l1.414-1.414L6.414 13H21z"
            />
          </svg>
        </button>
      </div>
      <aside className={`${style.sidebar} ${isMenu ? style.sidebar__active : ""}`} inert={!isMenu}>
        <nav className={style.menu} aria-label="Основные разделы">
          {sections.map(({ path, name }) => (
            <NavLink key={path} to={path} end className={style.item}>
              {name}
            </NavLink>
          ))}
        </nav>
        <Profile />
      </aside>
      {showLayers && !drawerType && (
        <button type="button" className={style.layers} onClick={() => onChange('header')}>
          Слои
        </button>
      )}
    </>
  );
};

export default HeaderDrawer;
