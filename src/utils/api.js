const API_BASE_URL = 'http://localhost:8081';

/**
 * Базовый fetch с обработкой ошибок
 */
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

/**
 * Получить список всех мостов
 */
export async function getBridges() {
  return fetchAPI('/bridges/');
}

/**
 * Получить список всех ЛЭП
 */
export async function getPowerlines() {
  return fetchAPI('/powerlines/');
}

/**
 * Получить список всех трубопроводов
 */
export async function getPipelines() {
  return fetchAPI('/pipelines/');
}

/**
 * Получить список всех насыпей
 */
export async function getEmbankments() {
  return fetchAPI('/embankments/');
}

/**
 * Получить список всех газопроводов
 */
export async function getGazlines() {
  return fetchAPI('/gazlines/');
}

/**
 * Поиск объектов
 */
export async function searchObjects(searchParams) {
  return fetchAPI('/search/objects', {
    method: 'POST',
    body: JSON.stringify({
      query: searchParams.query || null,
      object_types: searchParams.objectTypes || null,
      owners: searchParams.owners || null,
      year_from: searchParams.yearFrom || null,
      year_to: searchParams.yearTo || null,
      limit: searchParams.limit || 50,
      offset: searchParams.offset || 0,
    }),
  });
}
