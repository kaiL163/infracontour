import { Popup } from 'react-leaflet';
import { demoTime } from '../utils/mapDemo';
import speedIcon from '../images/icon/speed-limit.svg';
import windowIcon from '../images/icon/maintenance-window.svg';
import plannedIcon from '../images/icon/planned-repair.svg';
import unplannedIcon from '../images/icon/unplanned-repair.svg';
import scheduleIcon from '../images/icon/train-schedule.svg';
import incidentIcon from '../images/icon/incident-layer.svg';
import style from './Map.module.scss';

const types = {
  speed: ['Ограничение скорости', speedIcon, 'Скорость'],
  windows: ['Технологическое окно', windowIcon, 'Режим'],
  planned: ['Плановый ремонт', plannedIcon, 'Работы'],
  unplanned: ['Внеплановый ремонт', unplannedIcon, 'Работы'],
  schedule: ['График движения', scheduleIcon, 'Движение'],
  incidents: ['Аварийное событие', incidentIcon, 'Событие'],
};

const formatTime = (hours) => {
  const time = new Date(demoTime.getTime() + hours * 3600000);
  return time.toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  }).replace(',', '');
};

const SectionPopup = ({ name, restriction, expanded }) => {
  const [title, icon, label] = types[restriction?.layer] || ['Участок пути'];
  const rows = restriction ? [
    ['Участок', name],
    ['Километры', restriction.kilometer],
    [label, restriction.speed || restriction.description],
    ['Действует', formatTime(restriction.from) + ' – ' + formatTime(restriction.until)],
    ['Источник', 'Набор от 25.11, v14'],
  ] : [
    ['Участок', name],
    ['Ограничения', 'Нет на видимых слоях'],
  ];
  const wide = window.innerWidth > 820;
  const width = Math.min(299, window.innerWidth - 25);

  return (
    <Popup
      className={style.popup}
      closeButton={false}
      offset={wide ? [170, 140] : [0, -10]}
      autoPanPaddingTopLeft={[expanded && wide ? 326 : 12, 12]}
      autoPanPaddingBottomRight={[12, 168]}
      minWidth={width}
      maxWidth={width}
    >
      <div className={style.card}>
        <h3>{icon && <img src={icon} width="28" height="28" alt="" />}{title}</h3>
        <dl>
          {rows.map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>
    </Popup>
  );
};

export default SectionPopup;
