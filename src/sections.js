export const sections = [
  { path: '/', name: 'Карта' },
  { path: '/incidents', name: 'Инциденты' },
  { path: '/dashboard', name: 'Панель показателей', roles: ['Диспетчер', 'Аналитик', 'Руководитель'] },
  { path: '/import', name: 'Импорт данных', roles: ['Аналитик', 'Администратор'] },
  { path: '/weights', name: 'Веса и нормативы', roles: ['Аналитик'] },
  { path: '/users', name: 'Пользователи', roles: ['Администратор'] },
  { path: '/audit', name: 'Журнал аудита', roles: ['Администратор', 'Руководитель'] },
];

export const menuFor = role => sections.filter(item => !item.roles || item.roles.includes(role));
