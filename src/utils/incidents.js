export const incidentsStorageKey = 'infrakontur-incidents';

export const loadIncidents = () => {
  try {
    const incidents = JSON.parse(localStorage.getItem(incidentsStorageKey));
    return Array.isArray(incidents) ? incidents : [];
  } catch {
    return [];
  }
};
