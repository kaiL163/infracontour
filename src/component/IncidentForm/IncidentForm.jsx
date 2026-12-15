import { localMinute, useMinute, zone } from '../../utils/time';
import { incidentError } from '../../utils/incidentValidation';
import { useState } from 'react';
import { stations, trackSections } from '../../utils/mapDemo';
import { IOSSwitch } from '../FilterItem/FilterItem';
import style from './IncidentForm.module.scss';

const equipmentOptions = ['Кран от 150 т', 'Тягач', 'Домкраты'];

const IncidentForm = ({ point, onCancel, onCreate }) => {
  const now = useMinute();
  const [fields, setFields] = useState({
    location: '', kilometer: '', occurredAt: null, type: '', derailedWagons: '', track: '', description: '',
  });
  const [equipment, setEquipment] = useState([]);
  const [dangerousCargo, setDangerousCargo] = useState(false);
  const [error, setError] = useState('');
  const coordinates = point?.map(value => value.toFixed(5)).join(', ');

  const data = {
    ...fields,
    location: fields.location.trim() || coordinates || '',
    occurredAt: fields.occurredAt ?? localMinute(now),
    equipment,
    dangerousCargo,
  };
  const problem = incidentError(data, now);

  const update = event => {
    const { name, value } = event.target;
    setError('');
    setFields(prev => ({ ...prev, [name]: value }));
  };

  const toggleEquipment = (item) => {
    setEquipment(prev => prev.includes(item) ? prev.filter(value => value !== item) : [...prev, item]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (incidentError(data, new Date())) return;

    try {
      onCreate({
        ...data,
        occurredAt: new Date(data.occurredAt).toISOString(),
        kilometer: data.kilometer.trim(),
        description: data.description.trim(),
        derailedWagons: Number(data.derailedWagons),
      });
    } catch {
      setError('Не удалось сохранить инцидент в этом браузере.');
    }
  };

  return (
    <aside className={style.container} aria-labelledby="incident-title">
      <form className={style.form} onSubmit={handleSubmit}>
        <div className={style.content}>
          <header>
            <h2 id="incident-title" className={style.title}>Новый инцидент</h2>
            <p className={style.hint} aria-live="polite">
              {point
                ? 'Место выбрано щелчком по карте, его можно уточнить вручную'
                : 'Выберите место щелчком по карте или укажите его вручную'}
            </p>
          </header>

          <label className={style.field}>
            Перегон или станция
            <input
              name="location"
              value={fields.location}
              onChange={update}
              list="incident-locations"
              placeholder={coordinates || 'Новокуйбышевская – Безенчук'}
              required={!point}
            />
            <datalist id="incident-locations">
              <option value="Новокуйбышевская – Безенчук" />
              {[...stations, ...trackSections].map(({ name }) => <option key={name} value={name} />)}
            </datalist>
          </label>

          <div className={style.row}>
            <label className={style.field}>
              Километр, пикет
              <input name="kilometer" required value={fields.kilometer} onChange={update} placeholder="1047 км 3 пк" />
            </label>
            <label className={style.field}>
              Время события
              <input name="occurredAt" type="datetime-local" required value={data.occurredAt}
                onChange={update} max={localMinute(now)} />
              <small>{zone()}</small>
            </label>
          </div>

          <label className={style.field}>
            Вид инцидента
            <select name="type" required value={fields.type} onChange={update}>
              <option value="" disabled>Выберите вид</option>
              <option>Сход подвижного состава</option>
              <option>Повреждение пути</option>
              <option>Повреждение контактной сети</option>
              <option>Другое</option>
            </select>
          </label>

          <div className={style.row}>
            <label className={style.field}>
              Сошедших вагонов
              <input name="derailedWagons" required value={fields.derailedWagons} onChange={update} type="number" min={fields.type === 'Сход подвижного состава' ? 1 : 0} step="1" placeholder="6" />
            </label>
            <label className={style.field}>
              Путь
              <select name="track" required value={fields.track} onChange={update}>
                <option value="" disabled>Выберите путь</option>
                <option>1 главный</option>
                <option>2 главный</option>
                <option>Станционный</option>
              </select>
            </label>
          </div>

          <fieldset className={style.equipment}>
            <legend>Требуемая техника</legend>
            <div className={style.equipment__items}>
              {equipmentOptions.map(item => (
                <button
                  type="button"
                  key={item}
                  className={style.equipment__item}
                  aria-pressed={equipment.includes(item)}
                  onClick={() => toggleEquipment(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          <label className={style.cargo}>
            Опасный груз в составе
            <IOSSwitch checked={dangerousCargo} onChange={(e) => setDangerousCargo(e.target.checked)} />
          </label>

          <label className={style.field}>
            Описание
            <textarea name="description" required value={fields.description} onChange={update} placeholder="Сход 6 вагонов с щебнем, путь перекрыт, контактная сеть повреждена" rows={3} />
          </label>

        </div>

        {(error || problem) && <p className={error ? style.error : style.validation} role="status">{error || problem}</p>}
        <div className={style.actions}>
          <button type="button" className={style.actions__cancel} onClick={onCancel}>Отмена</button>
          <button type="submit" disabled={Boolean(problem)} className={style.actions__create}>Создать и рассчитать сценарии</button>
        </div>
      </form>
    </aside>
  );
};

export default IncidentForm;
