import { useEffect } from 'react';
import { MapContainer, Marker, Popup, Polyline, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

const createPinIcon = (color, label, isPlayer = false) =>
  L.divIcon({
    className: '',
    html: `<div style="position:relative; display:flex; flex-direction:column; align-items:center; transform:translate(-50%, -50%);">
      <div style="
        background:${color};
        width:${isPlayer ? '16px' : '14px'};
        height:${isPlayer ? '16px' : '14px'};
        border-radius:50%;
        border:2.5px solid #fff;
        box-shadow:0 2px 6px rgba(0,0,0,0.8);
      "></div>
      ${label ? `<div style="
        margin-top:3px;
        background:rgba(15, 23, 42, 0.85);
        color:#fff;
        padding:2px 6px;
        border-radius:6px;
        font-size:11px;
        font-weight:600;
        white-space:nowrap;
        border:1px solid rgba(255,255,255,0.15);
      ">${label}</div>` : ''}
    </div>`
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

function CameraController({ flyCoords }) {
  const map = useMap();
  useEffect(() => {
    if (flyCoords) {
      map.flyTo([-flyCoords.z, flyCoords.x], 0, { duration: 1 });
    }
  }, [flyCoords, map]);
  return null;
}

export default function MapView({
  players,
  locations,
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

  return (
    <MapContainer
      center={[0, 0]}
      zoom={-2}
      minZoom={-4}
      maxZoom={4}
      zoomControl={false}
      crs={L.CRS.Simple}
      style={{ height: '100%', width: '100%', background: '#11141a' }}
    >
      {gridLines.map((line, idx) => (
        <Polyline key={idx} positions={line} pathOptions={{ color: '#1e2430', weight: 1 }} />
      ))}

      <Polyline positions={[[-5000, 0], [5000, 0]]} pathOptions={{ color: '#2e3748', weight: 2 }} />
      <Polyline positions={[[0, -5000], [0, 5000]]} pathOptions={{ color: '#2e3748', weight: 2 }} />

      <MapClickHandler onMapClick={onMapClick} />
      <CameraController flyCoords={flyCoords} />

      {/* Червона мітка при кліку по карті */}
      {clickedCoords && (
        <Marker
          position={[-clickedCoords.z, clickedCoords.x]}
          icon={createPinIcon('#ef4444', `X: ${clickedCoords.x}, Z: ${clickedCoords.z}`)}
        />
      )}

      {/* Збережені місця та станції метро */}
      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={[-loc.z, loc.x]}
          icon={createPinIcon(loc.type === 'metro' ? '#38bdf8' : '#f59e0b', loc.name)}
        >
          <Popup>
            <div style={{ color: '#111', minWidth: '140px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{loc.name}</div>
              <div style={{ fontSize: '12px', color: '#555', margin: '4px 0' }}>
                {loc.type === 'metro' ? '🚇 Станція метро' : '🏙️ Локація'} • X: {Math.round(loc.x)}, Z: {Math.round(loc.z)}
              </div>
              <button
                onClick={() => onSelectTarget({ name: loc.name, x: loc.x, z: loc.z })}
                style={{ width: '100%', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px', fontWeight: 'bold' }}
              >
                Маршрут сюди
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
          icon={createPinIcon('#22c55e', p.name, true)}
        >
          <Popup>
            <div style={{ color: '#111', minWidth: '140px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>🟢 {p.name}</div>
              <div style={{ fontSize: '12px', color: '#555', margin: '4px 0' }}>
                X: {Math.round(p.position.x)}, Y: {Math.round(p.position.y)}, Z: {Math.round(p.position.z)}
              </div>
              <button
                onClick={() => onSelectTarget({ name: p.name, x: p.position.x, z: p.position.z })}
                style={{ width: '100%', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px', fontWeight: 'bold' }}
              >
                Стежити / Ціль
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
