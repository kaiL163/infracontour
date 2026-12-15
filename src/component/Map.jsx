import { CircleMarker, Polyline, Marker, Popup, MapContainer, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { Link } from 'react-router-dom';
import L from "leaflet";
import iconBridge from '/src/images/icon/marker-bridge.svg';
import iconGaz from '/src/images/icon/marker-gaz.svg';
import iconOil from '/src/images/icon/marker-oil.svg';
import iconLap from '/src/images/icon/marker-electro.svg';
import iconMound from '/src/images/icon/marker-mound.svg';
import iconBridgeSelected from '/src/images/icon/marker-bridge-selected.svg';
import iconGazSelected from '/src/images/icon/marker-gaz-selected.svg';
import iconOilSelected from '/src/images/icon/marker-oil-selected.svg';
import iconLapSelected from '/src/images/icon/marker-electro-selected.svg';
import iconMoundSelected from '/src/images/icon/marker-mound-selected.svg';
import incidentIcon from '/src/images/icon/marker-incident.svg';
import baseIcon from '/src/images/icon/base-vp.svg';
import { Fragment, useEffect } from "react";
import { demoIncidents, objects, stations, trackSections } from "../utils/mapDemo";
import SectionPopup from './SectionPopup';
import style from './Map.module.scss';

// Компонент для центрирования карты на результатах поиска
function MapCenter({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], zoom || map.getZoom());
  }, [lat, lon, zoom, map]);
  return null;
}

function IncidentPointPicker({ onSelect }) {
  const map = useMapEvents({ click: ({ latlng }) => onSelect([latlng.lat, latlng.lng]) });
  useEffect(() => {
    const container = map.getContainer();
    map.closePopup();
    container.classList.add(style.picking);
    return () => container.classList.remove(style.picking);
  }, [map]);
  return null;
}

const incidentMarker = L.icon({
  iconUrl: incidentIcon,
  iconSize: [44, 44],
  popupAnchor: [0, -16],
  tooltipAnchor: [16, 0],
});

const trackBounds = trackSections.flatMap(section => section.positions);
const trackStyle = { color: '#455d70', weight: 4 };
const stationStyle = { ...trackStyle, weight: 2, fillColor: '#fff', fillOpacity: 1 };

const markerIcons = (iconUrl, selectedUrl) => ({
  normal: L.icon({ iconUrl, iconSize: [36, 36], className: style.object }),
  selected: L.icon({ iconUrl: selectedUrl, iconSize: [50, 50], className: 'selected-marker ' + style.object }),
});

const icons = {
  bridge: markerIcons(iconBridge, iconBridgeSelected),
  powerline: markerIcons(iconLap, iconLapSelected),
  gazline: markerIcons(iconGaz, iconGazSelected),
  pipeline: markerIcons(iconOil, iconOilSelected),
  embankment: markerIcons(iconMound, iconMoundSelected),
  base: markerIcons(baseIcon, baseIcon),
};

function PreviewSize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

const MapView = ({ hours = 0, expanded, preview, visibleLayers = {}, onMarkerClick, searchResults = [], selectedMarker, incidents, incidentPoint, onIncidentPointSelect }) => {
  const searchResult = searchResults.find(item => item.id === selectedMarker) || searchResults[0];
  const searchCenter = searchResult?.centroid;

  return (
    <MapContainer
      center={preview?.point}
      zoom={preview ? 9 : undefined}
      scrollWheelZoom={!preview}
      bounds={preview ? undefined : trackBounds}
      boundsOptions={{ paddingTopLeft: [Math.min(window.innerWidth / 3, 340), 100], paddingBottomRight: [65, 65] }}
      zoomSnap={0.25}
      style={{ height: preview ? "100%" : "100vh", width: "100%", backgroundColor: '#eeece5' }}
    >
      <TileLayer
        opacity={0.45}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {preview && <PreviewSize />}
      {searchCenter && <MapCenter lat={searchCenter.lat} lon={searchCenter.lon} zoom={12} />}
      {searchResult?.type === 'rail' && hours >= searchResult.from && hours < searchResult.until && visibleLayers[searchResult.layer] && (
        <CircleMarker center={[searchCenter.lat, searchCenter.lon]} radius={9} pathOptions={stationStyle} interactive={false}>
          <Tooltip permanent direction="top">{searchResult.kilometer} км</Tooltip>
        </CircleMarker>
      )}
      {onIncidentPointSelect && <IncidentPointPicker onSelect={onIncidentPointSelect} />}
      {trackSections.map(({ name, positions }) => (
        <Polyline key={name} positions={positions} pathOptions={trackStyle} interactive={false} />
      ))}
      {!preview && trackSections.map(({ name, positions, restriction }) => {
        const active = restriction && visibleLayers[restriction.layer] &&
          hours >= restriction.from && hours < restriction.until;

        return (
          <Fragment key={name}>
            {active && (
              <Polyline
                positions={positions}
                pathOptions={{
                  color: restriction.color,
                  weight: 8,
                  opacity: 0.9,
                  dashArray: ['planned', 'schedule'].includes(restriction.layer) ? '9 6' : null,
                }}
                interactive={false}
              />
            )}
            {!onIncidentPointSelect && (
              <Polyline key={String(active)} positions={positions} pathOptions={{ weight: 16, opacity: 0 }}>
                <SectionPopup name={name} restriction={active ? restriction : null} expanded={expanded} />
              </Polyline>
            )}
          </Fragment>
        );
      })}
      {stations.map((station, index) => (
        <CircleMarker
          key={station.id}
          center={[station.centroid.lat, station.centroid.lon]}
          radius={selectedMarker === station.id ? 9 : 5}
          pathOptions={stationStyle}
          interactive={!preview}
          eventHandlers={preview ? undefined : { click: () => onMarkerClick(station) }}
        >
          <Tooltip permanent direction={index % 2 ? "top" : "bottom"} offset={[0, index % 2 ? -6 : 6]} className={style.station}>
            {station.name}
          </Tooltip>
        </CircleMarker>
      ))}
      {preview && <Marker position={preview.point} icon={incidentMarker} interactive={false} />}
      {visibleLayers.incidents && [...demoIncidents, ...incidents].filter(({ point }) => point).map((incident) => (
        <Marker
          key={incident.id}
          position={incident.point}
          icon={incidentMarker}
        >
          <Tooltip>{incident.location}{incident.kilometer && `, ${incident.kilometer}`}</Tooltip>
          <Popup>
            <strong>{incident.type}</strong>
            <div>{incident.location}</div>
            {incident.description && <div>{incident.description}</div>}
            <Link to={`/incidents?id=${incident.id}`}>Открыть инцидент</Link>
          </Popup>
        </Marker>
      ))}
      {incidentPoint && (
        <Marker zIndexOffset={1000} position={incidentPoint} icon={incidentMarker} interactive={false}>
          <Tooltip permanent direction="top" offset={[-16, -22]}>Место инцидента</Tooltip>
        </Marker>
      )}
      {objects.map(item => visibleLayers[item.layer] && (
        <Marker
          key={item.id}
          position={[item.centroid.lat, item.centroid.lon]}
          icon={selectedMarker === item.id ? icons[item.type].selected : icons[item.type].normal}
          eventHandlers={{ click: () => onMarkerClick(item) }}
        >
          <Tooltip>{item.name}</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView;
