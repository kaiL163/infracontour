import Brand from '../Brand/Brand';
import style from './HeaderDrawer.module.scss';

const HeaderDrawer = ({ toggleDrawerActive, isDrawerActive, drawerType }) => {
  return (
    <div className={style.container}>
      <Brand compact />

      <button
        onClick={() => {
          const isMarkerActive = isDrawerActive && drawerType === 'marker';
          const drawerStatus = isMarkerActive ? true : !isDrawerActive;

          toggleDrawerActive(drawerStatus);
        }}
        className={style.button}
      >
        <svg
          className={`${style.close} ${(isDrawerActive && drawerType === 'header') && style.close__active}`}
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
          className={`${style.open} ${(!isDrawerActive && drawerType) === 'header' && style.open__active}`}
          xmlns="http://www.w3.org/2000/svg"
          width="38"
          height="39"
          viewBox="0 0 38 39"
        >
          <title>Hamburger-lg SVG Icon</title>
          <path
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4.75 27.3502H33.25M4.75 19.4335H33.25M4.75 11.5168H33.25"
          />
        </svg>

        <svg
          className={`${style.back} ${(isDrawerActive && drawerType === 'marker') && style.back__active}`}
          xmlns="http://www.w3.org/2000/svg"
          width="38"
          height="38"
          viewBox="0 0 24 24"
        >
          <title>Arrow-back SVG Icon</title>
          <path
            stroke="none"
            d="M21 11H6.414l5.293-5.293l-1.414-1.414L2.586 12l7.707 7.707l1.414-1.414L6.414 13H21z"
          />
        </svg>
      </button>
    </div>
  );
};

export default HeaderDrawer;
