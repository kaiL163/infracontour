import { CircleMarker, LayerGroup, Marker, Popup, MapContainer, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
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
import { useEffect, useState } from "react";
import { getBridges, getPowerlines, getPipelines, getEmbankments, getGazlines } from "../utils/api";

// Компонент для центрирования карты на результатах поиска
function MapCenter({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], zoom || map.getZoom());
  }, [lat, lon, zoom, map]);
  return null;
}

function IncidentPointPicker({ onSelect }) {
  useMapEvents({ click: ({ latlng }) => onSelect([latlng.lat, latlng.lng]) });
  return null;
}

const incidentMarkerOptions = {
  color: '#ffffff',
  fillColor: '#E21A1A',
  fillOpacity: 1,
  weight: 3,
};

const MapView = ({ visibleLayers, onMarkerClick, searchResults = [], selectedMarker, incidents, incidentPoint, onIncidentPointSelect }) => {
  const [lapArray, setLapArray] = useState([]);
  const [bridgeArray, setBridgeArray] = useState([]);
  const [oilArray, setOilArray] = useState([]);
  const [gazArray, setGazArray] = useState([]);
  const [moundArray, setMoundArray] = useState([]);

  // Функция для получения иконки по типу объекта
  const getIconByType = (type) => {
    switch (type) {
      case 'bridge':
        return markerBridge;
      case 'powerline':
        return markerLap;
      case 'gazline':
        return markerGaz;
      case 'pipeline':
        return markerOil;
      case 'embankment':
        return markerMound;
      default:
        return markerBridge;
    }
  };

  // Создаем увеличенную иконку для выделенного маркера
  const getSelectedIconByType = (type) => {
    switch (type) {
      case 'bridge':
        return L.icon({
          iconUrl: iconBridgeSelected,
          iconSize: [50, 50], // Увеличиваем размер для выделения
          className: 'selected-marker'
        });
      case 'powerline':
        return L.icon({
          iconUrl: iconLapSelected,
          iconSize: [50, 50],
          className: 'selected-marker'
        });
      case 'gazline':
        return L.icon({
          iconUrl: iconGazSelected,
          iconSize: [50, 50],
          className: 'selected-marker'
        });
      case 'pipeline':
        return L.icon({
          iconUrl: iconOilSelected,
          iconSize: [50, 50],
          className: 'selected-marker'
        });
      case 'embankment':
        return L.icon({
          iconUrl: iconMoundSelected,
          iconSize: [50, 50],
          className: 'selected-marker'
        });
      default:
        return L.icon({
          iconUrl: iconBridgeSelected,
          iconSize: [50, 50],
          className: 'selected-marker'
        });
    }
  };

  const handleMarkerClick = (item) => {
    onMarkerClick(item);
  };

  // Фильтруем обычные маркеры, чтобы исключить результаты поиска
  const filteredBridgeArray = bridgeArray.filter(bridge =>
    !searchResults.some(result => result.id === bridge.id)
  );
  const filteredLapArray = lapArray.filter(lap =>
    !searchResults.some(result => result.id === lap.id)
  );
  const filteredOilArray = oilArray.filter(oil =>
    !searchResults.some(result => result.id === oil.id)
  );
  const filteredGazArray = gazArray.filter(gaz =>
    !searchResults.some(result => result.id === gaz.id)
  );
  const filteredMoundArray = moundArray.filter(mound =>
    !searchResults.some(result => result.id === mound.id)
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const [powerlines, pipelines, bridges, embankments, gazlines] = await Promise.all([
          getPowerlines(),
          getPipelines(),
          getBridges(),
          getEmbankments(),
          getGazlines(),
        ]);
        setLapArray(powerlines);
        setOilArray(pipelines);
        setBridgeArray(bridges);
        setMoundArray(embankments);
        setGazArray(gazlines);
      } catch (error) {
        console.error('Ошибка при загрузке данных:', error);
      }
    };

    loadData();
  }, []);

  const markerBridge = L.icon({
    iconUrl: iconBridge,
    iconSize: [40, 40],
  });

  const markerLap = L.icon({
    iconUrl: iconLap,
    iconSize: [40, 40]
  });

  const markerGaz = L.icon({
    iconUrl: iconGaz,
    iconSize: [40, 40]
  });

  const markerOil = L.icon({
    iconUrl: iconOil,
    iconSize: [40, 40]
  });

  const markerMound = L.icon({
    iconUrl: iconMound,
    iconSize: [40, 40]
  });

  // Центрирование карты на первом результате поиска
  const searchCenter = searchResults[0]?.centroid;

  return (
    <MapContainer
      center={[53.195878, 50.100202]}
      zoom={10}
      style={{ height: "100vh", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {searchCenter && <MapCenter lat={searchCenter.lat} lon={searchCenter.lon} zoom={12} />}
      {onIncidentPointSelect && <IncidentPointPicker onSelect={onIncidentPointSelect} />}
      {visibleLayers.incidents && incidents.filter(({ point }) => point).map((incident) => (
        <CircleMarker
          key={incident.id}
          center={incident.point}
          pathOptions={incidentMarkerOptions}
          radius={11}
          interactive={!onIncidentPointSelect}
        >
          <Tooltip>{incident.location}{incident.kilometer && `, ${incident.kilometer}`}</Tooltip>
          <Popup>
            <strong>{incident.type}</strong>
            <div>{incident.location}</div>
            {incident.description && <div>{incident.description}</div>}
          </Popup>
        </CircleMarker>
      ))}
      {incidentPoint && (
        <CircleMarker center={incidentPoint} radius={14} pathOptions={incidentMarkerOptions} interactive={false}>
          <Tooltip permanent direction="top" offset={[0, -14]}>Место инцидента</Tooltip>
        </CircleMarker>
      )}
      {visibleLayers.bridges && (
        <LayerGroup>
          {filteredBridgeArray.map((bridge) => (
            <Marker
              key={bridge.id || `bridge-${bridge.centroid.lat}-${bridge.centroid.lon}`}
              position={[bridge.centroid.lat, bridge.centroid.lon]}
              icon={selectedMarker === bridge.id ? getSelectedIconByType('bridge') : markerBridge}
              eventHandlers={{ click: () => handleMarkerClick(bridge) }}
            />
          ))}
        </LayerGroup>
      )}
      {visibleLayers.lines && (
        <LayerGroup>
          {filteredLapArray.map((lap) => (
            <Marker
              key={lap.id || `lap-${lap.centroid.lat}-${lap.centroid.lon}`}
              position={[lap.centroid.lat, lap.centroid.lon]}
              icon={selectedMarker === lap.id ? getSelectedIconByType('powerline') : markerLap}
              eventHandlers={{ click: () => handleMarkerClick(lap) }}
            />
          ))}
        </LayerGroup>
      )}
      {visibleLayers.oil && (
        <LayerGroup>
          {filteredOilArray.map((oil) => (
            <Marker
              key={oil.id || `oil-${oil.centroid.lat}-${oil.centroid.lon}`}
              position={[oil.centroid.lat, oil.centroid.lon]}
              icon={selectedMarker === oil.id ? getSelectedIconByType('pipeline') : markerOil}
              eventHandlers={{ click: () => handleMarkerClick(oil) }}
            />
          ))}
        </LayerGroup>
      )}
      {visibleLayers.gaz && (
        <LayerGroup>
          {filteredGazArray.map((gaz) => (
            <Marker
              key={gaz.id || `gaz-${gaz.centroid.lat}-${gaz.centroid.lon}`}
              position={[gaz.centroid.lat, gaz.centroid.lon]}
              icon={selectedMarker === gaz.id ? getSelectedIconByType('gazline') : markerGaz}
              eventHandlers={{ click: () => handleMarkerClick(gaz) }}
            />
          ))}
        </LayerGroup>
      )}
      {visibleLayers.mounds && (
        <LayerGroup>
          {filteredMoundArray.map((mound) => (
            <Marker
              key={mound.id || `mound-${mound.centroid.lat}-${mound.centroid.lon}`}
              position={[mound.centroid.lat, mound.centroid.lon]}
              icon={selectedMarker === mound.id ? getSelectedIconByType('embankment') : markerMound}
              eventHandlers={{ click: () => handleMarkerClick(mound) }}
            />
          ))}
        </LayerGroup>
      )}
      {/* Отображаем результаты поиска с другим стилем */}
      {searchResults.length > 0 && (
        <LayerGroup>
          {searchResults.map((result) => (
            <Marker
              position={[result.centroid.lat, result.centroid.lon]}
              icon={selectedMarker === result.id ? getSelectedIconByType(result.type) : getIconByType(result.type)}
              eventHandlers={{ click: () => handleMarkerClick(result) }}
              key={`search-${result.id}`}
              opacity={0.8}
            >
              <Popup>
                <div>
                  <strong>{result.name} (Результат поиска)</strong>
                  <br />
                  {result.description && <span>{result.description}</span>}
                </div>
              </Popup>
            </Marker>
          ))}
        </LayerGroup>
      )}
    </MapContainer>
  );
};

export default MapView;
