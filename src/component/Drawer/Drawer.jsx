import FilterItem from '../FilterItem/FilterItem.jsx';
import style from './Drawer.module.scss';
import lapIcon from "../../images/icon/electro.svg";
import oilIcon from "../../images/icon/oil.svg";
import gazIcon from "../../images/icon/gaz.svg";
import moundIcon from "../../images/icon/mound.svg";
import bridgeIcon from "../../images/icon/sidebar-bridge.svg";
import baseIcon from "../../images/icon/base-vp.svg";
import speedIcon from "../../images/icon/speed-limit.svg";
import windowIcon from "../../images/icon/maintenance-window.svg";
import plannedIcon from "../../images/icon/planned-repair.svg";
import unplannedIcon from "../../images/icon/unplanned-repair.svg";
import scheduleIcon from "../../images/icon/train-schedule.svg";
import incidentIcon from "../../images/icon/incident-layer.svg";
import { useState } from 'react';

const keysLabels = {
  'description': 'Описание',
  'diameter_mm': 'Диаметр (мм)',
  'name': 'Название',
  'owner': 'Владелец',
  'year_commissioned': 'Год ввода',
  'pressure_mpa': 'Давление (МПа)',
  'length_m': 'Длина (м)',
  'voltage_kv': 'Вольтаж (кв)',
}

const restrictions = [
  { key: 'speed', name: 'Ограничения скорости', icon: speedIcon },
  { key: 'windows', name: '«Окна»', icon: windowIcon },
  { key: 'planned', name: 'Плановые ремонты', icon: plannedIcon },
  { key: 'unplanned', name: 'Внеплановые ремонты', icon: unplannedIcon },
  { key: 'schedule', name: 'График движения', icon: scheduleIcon },
  { key: 'incidents', name: 'Аварийные события', icon: incidentIcon },
];

const objectLayers = [
  { key: 'bridges', name: 'Мосты', icon: bridgeIcon },
  { key: 'lines', name: 'ЛЭП', icon: lapIcon },
  { key: 'gaz', name: 'Газопроводы', icon: gazIcon },
  { key: 'oil', name: 'Нефтепроводы', icon: oilIcon },
  { key: 'mounds', name: 'Насыпи', icon: moundIcon },
];

const Drawer = ({ isDrawerActive, drawerType, visibleLayers, onToggleLayer, currentMarker, onSearch, searchResults, onSearchResultClick, onSearchClear, onCreateIncident }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarLayers, setSidebarLayers] = useState({
    speed: true,
    windows: true,
    planned: true,
    unplanned: true,
    schedule: false,
    bases: true,
  });

  const handleToggleSidebarLayer = (key, isVisible) => {
    if (key === 'incidents') {
      onToggleLayer(key, isVisible);
      return;
    }
    setSidebarLayers(prev => ({ ...prev, [key]: isVisible }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    } else {
      onSearchClear();
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (!value.trim()) {
      onSearchClear();
    }
  };

  const getTypeLabel = (type) => {
    const typeLabels = {
      'bridge': 'Мост',
      'embankment': 'Насыпь',
      'pipeline': 'Нефтепровод',
      'powerline': 'ЛЭП',
      'gazline': 'Газопровод',
      'item': 'Элемент',
      'rail': 'Путевый',
      'road': 'Дорожный',
      'pedestrian': 'Пешеходный',
    };
    return typeLabels[type] || type;
  };

  console.log(currentMarker);

  return (
    <div className="drawer">
      <div
        className={`${style.container} ${isDrawerActive ? style.container__active : ""}`}
      >
        <div className={`${style.container__menu} ${isDrawerActive && drawerType === 'header' ? style.container__menu__active : ""}`}>
          <div className={style.wrapper__scroll}>
            <div className={style.wrapper__search}>
              <form onSubmit={handleSearch} className={style.search__form}>
                <input
                  type="text"
                  placeholder="Станция, км или объект"
                  aria-label="Станция, км или объект"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className={style.search__input}
                />
                <button type="submit" className={style.search__button} aria-label="Поиск">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M19 19L14.65 14.65"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </form>
              {searchResults && searchResults.length > 0 && (
                <div className={style.search__results}>
                  <div className={style.search__results__title}>Найдено: {searchResults.length}</div>
                  {Array.from(new Set(searchResults.map(r => r.name))).map(uniqueName => {
                    const resultsWithSameName = searchResults.filter(r => r.name === uniqueName);
                    const firstResult = resultsWithSameName[0];

                    return (
                      <div
                        key={`${firstResult.id}-${uniqueName}`}
                        className={style.search__result__item}
                        onClick={() => onSearchResultClick(firstResult)}
                      >
                        <div className={style.search__result__name}>{uniqueName}</div>
                        <div className={style.search__result__type}>{getTypeLabel(firstResult.type)}</div>
                        {resultsWithSameName.length > 1 && (
                          <div className={style.search__result__count}>
                          ({resultsWithSameName.length} варианта)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {searchResults && searchResults.length === 0 && searchQuery && (
                <div className={style.search__results}>
                  <div className={style.search__results__empty}>Ничего не найдено</div>
                </div>
              )}
            </div>
            <section className={style.wrapper__filter} aria-labelledby="restriction-filters">
              <h2 id="restriction-filters" className={style.filter__title}>Ограничения</h2>
              {restrictions.map(({ key, name, icon }) => (
                <FilterItem
                  key={key}
                  imageIcon={icon}
                  name={name}
                  layerKey={key}
                  isVisible={key === 'incidents' ? visibleLayers.incidents : sidebarLayers[key]}
                  onToggle={handleToggleSidebarLayer}
                />
              ))}
            </section>

            <section className={style.wrapper__filter} aria-labelledby="object-filters">
              <h2 id="object-filters" className={style.filter__title}>Объекты и ресурсы</h2>
              <FilterItem
                imageIcon={baseIcon}
                name="Базы ВП"
                layerKey="bases"
                isVisible={sidebarLayers.bases}
                onToggle={handleToggleSidebarLayer}
              />
              {objectLayers.map(({ key, name, icon }) => (
                <FilterItem
                  key={key}
                  imageIcon={icon}
                  name={name}
                  layerKey={key}
                  isVisible={visibleLayers[key]}
                  onToggle={onToggleLayer}
                />
              ))}
            </section>
          </div>

          <div className={style.wrapper__footer}>
            <button type="button" className={style.button__add} onClick={onCreateIncident}>+ Создать инцидент</button>
            <div className={style.user}>
              <div className={style.user__info}>
                <span className={style.user__avatar} aria-hidden="true">ИИ</span>
                <div>
                  <div className={style.user__text}>Иванов И. И.</div>
                  <div className={style.user__role}>Диспетчер</div>
                </div>
              </div>
              <a className={style.link} href="#" aria-label="Выйти">
                <svg
                  className={style.link__logOut}
                  width="25"
                  height="25"
                  viewBox="0 0 25 25"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M15.5 4.50098H5.5V18.501C5.5 19.0314 5.71071 19.5401 6.08579 19.9152C6.46086 20.2903 6.96957 20.501 7.5 20.501H15.5M16.5 15.501L19.5 12.501M19.5 12.501L16.5 9.50098M19.5 12.501H9.5"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className={`${style.container__info} ${isDrawerActive && drawerType === 'marker' ? style.container__info__active : ""}`}>
          {currentMarker && (
            <div className={style.marker__info}>
              <h3 className={style.marker__title}>{currentMarker.name}</h3>
              <div className={style.marker__details}>
                {currentMarker.centroid && (
                  <>
                    <div className={style.marker__detail}>
                      <span className={style.marker__label}>Широта:</span>
                      <span className={style.marker__value}>{currentMarker.centroid.lat}</span>
                    </div>
                    <div className={style.marker__detail}>
                      <span className={style.marker__label}>Долгота:</span>
                      <span className={style.marker__value}>{currentMarker.centroid.lon}</span>
                    </div>
                  </>
                )}

                {getTypeLabel(currentMarker.type || currentMarker.bridge_type) && (
                  <div className={style.marker__detail}>
                    <span className={style.marker__label}>Тип:</span>
                    <span className={style.marker__value}>{getTypeLabel(currentMarker.type || currentMarker.bridge_type)}</span>
                  </div>
                )}

                {Object.entries(currentMarker).map(([key, val]) => {
                  if (key in keysLabels && val) {
                    console.log(key);

                    return (
                      <div className={style.marker__detail}>
                        <span className={style.marker__label}>{keysLabels[key]}:</span>
                        <span className={style.marker__value}>{val}</span>
                      </div>
                    )
                  }
                })}

                {currentMarker.specific_data && Object.entries(currentMarker.specific_data).map(([key, value]) => (
                  <div key={key} className={style.marker__detail}>
                    <span className={style.marker__label}>{key}:</span>
                    <span className={style.marker__value}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Drawer;
