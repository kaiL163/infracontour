import MapView from "../component/Map";
import HeaderDrawer from "../component/HeaderDrawer/HeaderDrawer";
import Drawer from "../component/Drawer/Drawer";
import IncidentForm from "../component/IncidentForm/IncidentForm";
import incidentStyle from "../component/IncidentForm/IncidentForm.module.scss";
import { useState, useEffect } from 'react';
import { searchObjects } from "../utils/api";

const incidentsStorageKey = 'infrakontur-incidents';

const loadIncidents = () => {
  try {
    const incidents = JSON.parse(localStorage.getItem(incidentsStorageKey));
    return Array.isArray(incidents) ? incidents : [];
  } catch {
    return [];
  }
};

export const Home = () => {
  const [isDrawerActive, setIsDrawerActive] = useState(false);
  const [drawerType, setDrawerType] = useState("header");
  const [currentMarker, setCurentMarker] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isIncidentFormOpen, setIsIncidentFormOpen] = useState(false);
  const [incidentPoint, setIncidentPoint] = useState(null);
  const [incidents, setIncidents] = useState(loadIncidents);
  const [incidentNotice, setIncidentNotice] = useState('');

  const [visibleLayers, setVisibleLayers] = useState({
    lines: true,
    mounds: true,
    oil: true,
    gaz: true,
    bridges: true,
    incidents: true,
  });

  const closeIncidentForm = () => {
    setIsIncidentFormOpen(false);
    setIncidentPoint(null);
  };

  const createIncident = (incident) => {
    const nextIncidents = [...incidents, { ...incident, id: crypto.randomUUID(), point: incidentPoint }];
    localStorage.setItem(incidentsStorageKey, JSON.stringify(nextIncidents));
    setIncidents(nextIncidents);
    handleToggleLayer('incidents', true);
    setIncidentNotice('Инцидент сохранён в этом браузере. Расчёт сценариев пока недоступен.');
    closeIncidentForm();
  };

  const handleToggleLayer = (layerKey, isVisible) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerKey]: isVisible
    }));
  };

  const handleSearch = async (query) => {
    setIsSearching(true);
    try {
      // Автоматически преобразуем первую букву в верхний регистр для кириллицы
      let processedQuery = query;
      if (query && query.length > 0) {
        // Для кириллических слов преобразуем первую букву в верхний регистр
        const firstChar = query.charAt(0);
        if (firstChar >= 'а' && firstChar <= 'я') {
          processedQuery = firstChar.toUpperCase() + query.slice(1);
        }
      }

      const data = await searchObjects({
        query: processedQuery,
        limit: 50,
        offset: 0
      });
      setSearchResults(data.results || []);
    } catch (error) {
      console.error('Ошибка при поиске:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultClick = (result) => {
    setCurentMarker(result);
    setSelectedMarker(result.id);
    setIsDrawerActive(true);
    setDrawerType('marker');
  };

  const handleSearchClear = () => {
    setSearchResults([]);
  };

  // Очищаем выделение маркера при закрытии информационного окна
  useEffect(() => {
    if (!isDrawerActive || drawerType !== 'marker') {
      setSelectedMarker(null);
    }
  }, [isDrawerActive, drawerType]);

  return (
    <>
      <HeaderDrawer
        toggleDrawerActive={(drawerStatus) => {
          setIsDrawerActive(drawerStatus);
          setDrawerType('header');
        }}
        isDrawerActive={isDrawerActive}
        drawerType={drawerType}
      />
      <Drawer
        isDrawerActive={isDrawerActive}
        drawerType={drawerType}
        visibleLayers={visibleLayers}
        onToggleLayer={handleToggleLayer}
        currentMarker={currentMarker}
        onSearch={handleSearch}
        searchResults={searchResults}
        onSearchResultClick={handleSearchResultClick}
        onSearchClear={handleSearchClear}
        onCreateIncident={() => {
          setIncidentNotice('');
          setIsIncidentFormOpen(true);
        }}
      />
      <MapView
        visibleLayers={visibleLayers}
        searchResults={searchResults}
        selectedMarker={selectedMarker}
        incidents={incidents}
        incidentPoint={incidentPoint}
        onIncidentPointSelect={isIncidentFormOpen ? setIncidentPoint : undefined}
        onMarkerClick={(item) => {
          if (isIncidentFormOpen && item.centroid) {
            setIncidentPoint([item.centroid.lat, item.centroid.lon]);
            return;
          }
          setIsDrawerActive(true);
          setDrawerType('marker');
          setCurentMarker(item);
          setSelectedMarker(item.id);
        }}
      />
      {isIncidentFormOpen && (
        <IncidentForm point={incidentPoint} onCancel={closeIncidentForm} onCreate={createIncident} />
      )}
      {incidentNotice && (
        <div className={incidentStyle.notice} role="status">{incidentNotice}</div>
      )}
    </>
  )
}
