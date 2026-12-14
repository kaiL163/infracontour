import { useState } from 'react';
import { IOSSwitch } from '../FilterItem/FilterItem';
import style from './IncidentForm.module.scss';

const equipmentOptions = ['Кран от 150 т', 'Тягач', 'Домкраты'];

const IncidentForm = ({ point, onCancel, onCreate }) => {
  const [equipment, setEquipment] = useState(equipmentOptions);
  const [dangerousCargo, setDangerousCargo] = useState(false);
  const [error, setError] = useState('');
  const coordinates = point?.map(value => value.toFixed(5)).join(', ');

  const toggleEquipment = (item) => {
    setEquipment(prev => prev.includes(item) ? prev.filter(value => value !== item) : [...prev, item]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const location = data.location.trim() || coordinates;
    if (!location) {
      setError('Укажите перегон или станцию.');
      return;
    }

    try {
      onCreate({
        ...data,
        location,
        kilometer: data.kilometer.trim(),
        description: data.description.trim(),
        derailedWagons: Number(data.derailedWagons),
        equipment,
        dangerousCargo,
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
              list="incident-locations"
              placeholder={coordinates || 'Новокуйбышевская – Безенчук'}
              required={!point}
            />
            <datalist id="incident-locations">
              <option value="Новокуйбышевская – Безенчук" />
            </datalist>
          </label>

          <div className={style.row}>
            <label className={style.field}>
              Километр, пикет
              <input name="kilometer" placeholder="1047 км 3 пк" />
            </label>
            <label className={style.field}>
              Время события
              <input name="occurredAt" type="datetime-local" required />
            </label>
          </div>

          <label className={style.field}>
            Вид инцидента
            <select name="type">
              <option>Сход подвижного состава</option>
              <option>Повреждение пути</option>
              <option>Повреждение контактной сети</option>
              <option>Другое</option>
            </select>
          </label>

          <div className={style.row}>
            <label className={style.field}>
              Сошедших вагонов
              <input name="derailedWagons" type="number" min="0" step="1" placeholder="6" />
            </label>
            <label className={style.field}>
              Путь
              <select name="track">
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
            <textarea name="description" placeholder="Сход 6 вагонов с щебнем, путь перекрыт, контактная сеть повреждена" rows={3} />
          </label>
          {error && <p className={style.error} role="alert">{error}</p>}
        </div>

        <div className={style.actions}>
          <button type="button" className={style.actions__cancel} onClick={onCancel}>Отмена</button>
          <button type="submit" className={style.actions__create}>Создать и рассчитать сценарии</button>
        </div>
      </form>
    </aside>
  );
};

export default IncidentForm;
