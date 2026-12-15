import MapView from "../component/Map";
import HeaderDrawer from "../component/HeaderDrawer/HeaderDrawer";
import Drawer from "../component/Drawer/Drawer";
import IncidentForm from "../component/IncidentForm/IncidentForm";
import incidentStyle from "../component/IncidentForm/IncidentForm.module.scss";
import { useState, useEffect } from 'react';
import { searchObjects } from "../utils/mapDemo";
import { incidentsStorageKey, loadIncidents } from '../utils/incidents';
import TimeSlider from '../component/TimeSlider/TimeSlider';
import { Link } from 'react-router-dom';

export const Home = () => {
  const [drawerType, setDrawerType] = useState('menu');
  const isDrawerActive = drawerType === 'header' || drawerType === 'marker';
  const [currentMarker, setCurentMarker] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isIncidentFormOpen, setIsIncidentFormOpen] = useState(false);
  const [incidentPoint, setIncidentPoint] = useState(null);
  const [incidents, setIncidents] = useState(loadIncidents);
  const [hours, setHours] = useState(4);
  const [incidentNotice, setIncidentNotice] = useState('');

  const [visibleLayers, setVisibleLayers] = useState({
    speed: true,
    windows: true,
    planned: true,
    unplanned: true,
    schedule: false,
    bases: true,
    lines: true,
    mounds: true,
    oil: true,
    gaz: true,
    bridges: true,
    incidents: true,
  });

  const closeIncidentForm = () => {
    setDrawerType('header');
    setIsIncidentFormOpen(false);
    setIncidentPoint(null);
  };

  const createIncident = (incident) => {
    const nextIncidents = [...incidents, { ...incident, id: crypto.randomUUID(), point: incidentPoint, createdAt: new Date().toISOString() }];
    localStorage.setItem(incidentsStorageKey, JSON.stringify(nextIncidents));
    setIncidents(nextIncidents);
    handleToggleLayer('incidents', true);
    setIncidentNotice(nextIncidents.at(-1).id);
    setHours(0);
    closeIncidentForm();
  };

  const handleToggleLayer = (layerKey, isVisible) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerKey]: isVisible
    }));
  };

  const handleSearch = (query) => {
    setSearchResults(searchObjects(query));
  };

  const handleSearchResultClick = (result) => {
    if (result.type === 'rail' && (hours < result.from || hours >= result.until)) setHours(Math.max(0, result.from));
    if (result.layer) handleToggleLayer(result.layer, true);
    setCurentMarker(result);
    setSelectedMarker(result.id);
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
      <HeaderDrawer drawerType={drawerType} onChange={setDrawerType} showLayers />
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
          setDrawerType(null);
          setIsIncidentFormOpen(true);
        }}
      />
      <MapView
        expanded={Boolean(drawerType)}
        hours={hours}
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
          setDrawerType('marker');
          setCurentMarker(item);
          setSelectedMarker(item.id);
        }}
      />
      {!isIncidentFormOpen && (
        <TimeSlider hours={hours} onChange={setHours} expanded={Boolean(drawerType)} />
      )}
      {isIncidentFormOpen && (
        <IncidentForm point={incidentPoint} onCancel={closeIncidentForm} onCreate={createIncident} />
      )}
      {incidentNotice && (
        <div className={incidentStyle.notice} role="status">
          Инцидент сохранён. <Link to={`/incidents?id=${incidentNotice}`}>Открыть карточку</Link>
          <button type="button" onClick={() => setIncidentNotice('')}>Закрыть</button>
        </div>
      )}
    </>
  )
}
