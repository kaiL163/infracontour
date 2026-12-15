import { localMinute } from './time';

export function incidentError(data, now) {
  if (!data.location.trim()) return 'Укажите станцию, перегон или точку на карте.';
  if (!/^\d+\s*(?:км\s*|[+,\s-]\s*)\d+\s*(?:пк)?$/i.test(data.kilometer.trim())) {
    return 'Укажите километр и пикет, например 1047 км 3 пк.';
  }
  const time = new Date(data.occurredAt);
  if (!Number.isFinite(time.getTime()) || localMinute(time) !== data.occurredAt) return 'Проверьте время события.';
  if (time > now) return 'Время события не может быть в будущем.';
  if (!data.type) return 'Выберите вид инцидента.';
  const count = Number(data.derailedWagons);
  if (data.derailedWagons === '' || !Number.isSafeInteger(count) || count < 0) return 'Укажите целое число вагонов от нуля.';
  if (data.type === 'Сход подвижного состава' && !count) return 'При сходе укажите хотя бы один вагон.';
  if (!data.track) return 'Выберите путь.';
  if (!data.equipment.length) return 'Выберите хотя бы один вид техники.';
  if (!data.description.trim()) return 'Добавьте описание инцидента.';
  return '';
}
