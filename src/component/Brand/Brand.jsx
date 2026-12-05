import style from './Brand.module.scss';

const Brand = ({ compact = false }) => {
  return (
    <div className={compact ? `${style.brand} ${style.compact}` : style.brand}>
      <span className={style.logo} aria-hidden="true" />
      <div>
        <div className={style.name}>ИнфраКонтур</div>
        <div className={style.description}>СППР восст. поездов</div>
      </div>
    </div>
  );
};

export default Brand;
