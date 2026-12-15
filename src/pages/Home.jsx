import { useMinute } from '../utils/time';
import { useDrawer } from '../utils/useDrawer';
import { useSession, logAction, shortName } from '../utils/demo';
import MapView from "../component/Map";
import HeaderDrawer from "../component/HeaderDrawer/HeaderDrawer";
import Drawer from "../component/Drawer/Drawer";
import IncidentForm from "../component/IncidentForm/IncidentForm";
import { useState, useEffect } from 'react';
import { incidentsStorageKey, loadIncidents } from '../utils/incidents';
import TimeSlider from '../component/TimeSlider/TimeSlider';
import { useNavigate } from 'react-router-dom';
import { calculate } from '../utils/scenarios';

export const Home = () => {
  const [drawerType, setDrawerType] = useDrawer();
  const { user, create } = useSession();
  const isDrawerActive = drawerType === 'header' || drawerType === 'marker';
  const [currentMarker, setCurentMarker] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [isIncidentFormOpen, setIsIncidentFormOpen] = useState(false);
  const [incidentPoint, setIncidentPoint] = useState(null);
  const [incidents] = useState(loadIncidents);
  const now = useMinute();
  const [hours, setHours] = useState(0);
  const navigate = useNavigate();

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
    const current = {
      ...incident,
      author: shortName(user) + ', ' + user.role.toLowerCase(),
      id: crypto.randomUUID(),
      point: incidentPoint,
      createdAt: new Date().toISOString(),
    };
    const number = incident.occurredAt.slice(0, 4) + '-' + String(143 + incidents.length).padStart(4, '0');
    localStorage.setItem(incidentsStorageKey, JSON.stringify([...incidents, current]));
    logAction(user, 'Создание инцидента', '№ ' + number, incident.location);
    calculate({ ...current, number }, user);
    navigate('/incidents/scenarios?id=' + current.id);
  };

  const handleToggleLayer = (layerKey, isVisible) => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerKey]: isVisible
    }));
  };

  const handleSearchResultClick = (result) => {
    if (result.type === 'rail' && (hours < result.from || hours >= result.until)) setHours(Math.max(0, result.from));
    if (result.layer) handleToggleLayer(result.layer, true);
    setCurentMarker({ ...result, fromSearch: true });
    setSelectedMarker(result.id);
    setDrawerType('marker');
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
        onSearchResultClick={handleSearchResultClick}
        onCreateIncident={create ? () => {
          setDrawerType(null);
          setIsIncidentFormOpen(true);
        } : undefined}
      />
      <MapView
        now={now}
        expanded={Boolean(drawerType)}
        hours={hours}
        visibleLayers={visibleLayers}
        searchResult={drawerType === 'marker' && currentMarker?.fromSearch ? currentMarker : null}
        selectedMarker={selectedMarker}
        incidents={incidents}
        incidentPoint={incidentPoint}
        onIncidentPointSelect={isIncidentFormOpen ? setIncidentPoint : undefined}
        onDismiss={drawerType === 'marker' ? () => setDrawerType(null) : undefined}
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
        <TimeSlider now={now} hours={hours} onChange={setHours} expanded={Boolean(drawerType)} />
      )}
      {isIncidentFormOpen && (
        <IncidentForm point={incidentPoint} onCancel={closeIncidentForm} onCreate={createIncident} />
      )}
    </>
  )
}
