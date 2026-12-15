import { closeDrawer } from '../../utils/useDrawer';
import { NavLink } from 'react-router-dom';
import { useSession } from '../../utils/demo';
import { menuFor } from '../../sections';
import Profile from '../Drawer/Profile';
import Brand from '../Brand/Brand';
import style from './HeaderDrawer.module.scss';

const HeaderDrawer = ({ drawerType, onChange, showLayers }) => {
  const { user } = useSession();
  const isMenu = drawerType === 'menu';
  const isMarker = drawerType === 'marker';

  return (
    <>
      <button
        type="button"
        className={`${style.button} ${style.launcher} ${!drawerType ? style.launcher__visible : ''}`}
        aria-label="Открыть меню"
        aria-expanded={false}
        inert={Boolean(drawerType)}
        onClick={() => onChange('menu')}
      >
        <svg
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
      </button>
      <div className={`${style.container} ${drawerType ? style.container__active : ''}`} inert={!drawerType}>
        <div className={style.brand}><Brand compact /></div>
        <button
          type="button"
          aria-label={isMarker ? 'Вернуться к слоям' : 'Закрыть панель'}
          aria-expanded={Boolean(drawerType)}
          onClick={() => onChange(closeDrawer(drawerType))}
          className={style.button}
        >
          <svg
            className={isMarker ? style.hidden : undefined}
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
            className={isMarker ? style.back : style.hidden}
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
          {menuFor(user.role).map(({ path, name }) => (
            <NavLink key={path} to={path} end={path !== '/incidents'} onClick={() => {
                if (window.matchMedia('(max-width: 960px)').matches) onChange(null);
              }} className={style.item}>
              {name}
            </NavLink>
          ))}
          {showLayers && (
            <button type="button" className={style.layers} onClick={() => onChange('header')}>Слои карты</button>
          )}
        </nav>
        <Profile />
      </aside>

    </>
  );
};

export default HeaderDrawer;
