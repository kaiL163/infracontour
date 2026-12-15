import { demoTime } from '../../utils/mapDemo';
import style from './TimeSlider.module.scss';

const TimeSlider = ({ hours, onChange, expanded }) => {
  const time = new Date(demoTime.getTime() + hours * 3600000);
  const label = time.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <section className={expanded ? style.expanded : style.container} aria-label="Срез ограничений">
      <div className={style.header}>
        <label htmlFor="restriction-time">Срез ограничений</label>
        <output title="Демонстрационное время" htmlFor="restriction-time">{label} {hours > 0 && `(+${hours} ч)`}</output>
        <button type="button" onClick={() => onChange(0)}>Сейчас</button>
      </div>
      <input
        id="restriction-time"
        type="range"
        min="0"
        max="48"
        value={hours}
        aria-valuetext={label}
        onChange={event => onChange(Number(event.target.value))}
      />
      <div className={style.ticks}>
        {[0, 6, 12, 24, 36, 48].map(hour => (
          <button key={hour} style={{ left: `${hour / 48 * 100}%` }} onClick={() => onChange(hour)}>
            {hour ? `+${hour} ч` : 'Сейчас'}
          </button>
        ))}
      </div>
    </section>
  );
};

export default TimeSlider;
