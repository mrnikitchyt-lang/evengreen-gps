import { useEffect } from 'react';
import { MapContainer, Marker, Popup, Polyline, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

const createDotIcon = (color, label) =>
  L.divIcon({
    className: '',
    html: `<div style="
      background:${color};
      width:14px;
      height:14px;
      border-radius:50%;
      border:2px solid #fff;
      box-shadow:0 0 6px #000;
      transform:translate(-7px, -7px);
    "></div>
    ${label ? `<div style="
      color:#fff;
      font-size:11px;
      font-weight:bold;
      text-shadow:1px 1px 2px #000, -1px -1px 2px #000;
      white-space:nowrap;
      transform:translate(-30%, -4px);
    ">${label}</div>` : ''}`
  });

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      const x = Math.round(e.latlng.lng);
      const z = Math.round(-e.latlng.lat);
      onMapClick({ x, z });
    },
  });
  return null;
}

function FlyToTarget({ flyCoords }) {
  const map = useMap();
  useEffect(() => {
    if (flyCoords) {
      map.flyTo([-flyCoords.z, flyCoords.x], 0, { duration: 1.2 });
    }
  }, [flyCoords, map]);
  return null;
}

export default function MapView({
  players,
  locations,
  nodes,
  edges,
  clickedCoords,
  flyCoords,
  onMapClick,
  onSelectTarget
}) {
  const gridLines = [];
  for (let i = -5000; i <= 5000; i += 500) {
    gridLines.push([[-5000, i], [5000, i]]);
    gridLines.push([[i, -5000], [i, 5000]]);
  }

  // Словник вузлів для швидкого малювання ліній доріг
  const nodeMap = {};
  nodes.forEach((n) => { nodeMap[n.id] = n; });

  return (
    <MapContainer
      center={[0, 0]}
      zoom={-2}
      minZoom={-4}
      maxZoom={4}
      crs={L.CRS.Simple}
      style={{ height: '100%', width: '100%', background: '#16181d' }}
    >
      {gridLines.map((line, idx) => (
        <Polyline key={idx} positions={line} pathOptions={{ color: '#2a2e38', weight: 1 }} />
      ))}

      <Polyline positions={[[-5000, 0], [5000, 0]]} pathOptions={{ color: '#3b4252', weight: 2 }} />
      <Polyline positions={[[0, -5000], [0, 5000]]} pathOptions={{ color: '#3b4252', weight: 2 }} />

      <MapClickHandler onMapClick={onMapClick} />
      <FlyToTarget flyCoords={flyCoords} />

      {/* Лінії доріг та метро з бази даних */}
      {edges.map((edge) => {
        const from = nodeMap[edge.from_node];
        const to = nodeMap[edge.to_node];
        if (!from || !to) return null;
        const color = edge.transport_type === 'metro' ? '#38bdf8' : edge.transport_type === 'ice_boat' ? '#818cf8' : '#a3a3a3';
        return (
          <Polyline
            key={edge.id}
            positions={[[-from.z, from.x], [-to.z, to.x]]}
            pathOptions={{ color, weight: edge.transport_type === 'metro' ? 4 : 2 }}
          />
        );
      })}

      {/* Мітка кліку по карті */}
      {clickedCoords && (
        <Marker position={[-clickedCoords.z, clickedCoords.x]} icon={createDotIcon('#ef4444', `${clickedCoords.x}, ${clickedCoords.z}`)} />
      )}

      {/* Міста та станції метро */}
      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={[-loc.z, loc.x]}
          icon={createDotIcon(loc.type === 'metro' ? '#38bdf8' : '#f59e0b', loc.name)}
        >
          <Popup>
            <div style={{ color: '#111' }}>
              <strong>{loc.name}</strong> ({loc.type === 'metro' ? 'Метро' : 'Місто'})<br />
              X: {Math.round(loc.x)}, Z: {Math.round(loc.z)}<br />
              <button
                onClick={() => onSelectTarget({ name: loc.name, x: loc.x, z: loc.z })}
                style={{ marginTop: '6px', padding: '4px 8px' }}
              >
                Обрати ціллю
              </button>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Живі гравці */}
      {players.map((p) => (
        <Marker
          key={p.uuid}
          position={[-p.position.z, p.position.x]}
          icon={createDotIcon('#4ade80', p.name)}
        >
          <Popup>
            <div style={{ color: '#111' }}>
              <strong>{p.name}</strong><br />
              X: {Math.round(p.position.x)}, Z: {Math.round(p.position.z)}<br />
              <button
                onClick={() => onSelectTarget({ name: p.name, x: p.position.x, z: p.position.z })}
                style={{ marginTop: '6px', padding: '4px 8px' }}
              >
                Стежити за гравцем
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
