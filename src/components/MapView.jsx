import { MapContainer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Створюємо кольорові круглі іконки для гравців та точок
const createDotIcon = (color, label) =>
  L.divIcon({
    className: 'custom-map-icon',
    html: `<div style="
      background:${color};
      width:14px;
      height:14px;
      border-radius:50%;
      border:2px solid #fff;
      box-shadow:0 0 6px #000;
    "></div>
    ${label ? `<div style="
      color:#fff;
      font-size:11px;
      font-weight:bold;
      text-shadow:1px 1px 2px #000, -1px -1px 2px #000;
      white-space:nowrap;
      transform:translate(-30%, 2px);
    ">${label}</div>` : ''}`,
    iconSize:,
    iconAnchor:,
  });

// Компонент для відстеження кліків по карті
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

export default function MapView({ players, locations, onMapClick, selectedTarget, onSelectTarget }) {
  // Генеруємо координатну сітку світу (від -5000 до +5000 з кроком 500 блоків)
  const gridLines = [];
  for (let i = -5000; i <= 5000; i += 500) {
    gridLines.push([[-5000, i], [5000, i]]); // Вертикальні лінії (X)
    gridLines.push([[i, -5000], [i, 5000]]); // Горизонтальні лінії (Z)
  }

  return (
    <MapContainer
      center={[0, 0]}
      zoom={-1}
      minZoom={-4}
      maxZoom={4}
      crs={L.CRS.Simple}
      style={{ height: '100%', width: '100%', background: '#16181d' }}
    >
      {/* Координатна сітка (крок 500 блоків) */}
      {gridLines.map((line, idx) => (
        <Polyline
          key={idx}
          positions={line}
          pathOptions={{ color: '#2a2e38', weight: 1 }}
        />
      ))}

      {/* Головні осі X=0 та Z=0 */}
      <Polyline positions={[[-5000, 0], [5000, 0]]} pathOptions={{ color: '#3b4252', weight: 2 }} />
      <Polyline positions={[[0, -5000], [0, 5000]]} pathOptions={{ color: '#3b4252', weight: 2 }} />

      <MapClickHandler onMapClick={onMapClick} />

      {/* Публічні точки та станції метро з Supabase */}
      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={[-loc.z, loc.x]}
          icon={createDotIcon(loc.type === 'metro' ? '#38bdf8' : '#f59e0b', loc.name)}
        >
          <Popup>
            <div style={{ color: '#111' }}>
              <strong>{loc.name}</strong> ({loc.type})<br />
              X: {Math.round(loc.x)}, Z: {Math.round(loc.z)}<br />
              <button
                onClick={() => onSelectTarget({ name: loc.name, x: loc.x, z: loc.z })}
                style={{ marginTop: '6px', padding: '4px 8px', cursor: 'pointer' }}
              >
                Прокласти маршрут сюди
              </button>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Живі гравці на карті */}
      {players.map((p) => (
        <Marker
          key={p.uuid}
          position={[-p.position.z, p.position.x]}
          icon={createDotIcon('#4ade80', p.name)}
        >
          <Popup>
            <div style={{ color: '#111' }}>
              <strong>Гравець: {p.name}</strong><br />
              X: {Math.round(p.position.x)}, Y: {Math.round(p.position.y)}, Z: {Math.round(p.position.z)}<br />
              <button
                onClick={() => onSelectTarget({ name: p.name, x: p.position.x, z: p.position.z })}
                style={{ marginTop: '6px', padding: '4px 8px', cursor: 'pointer' }}
              >
                Стежити / Ціль навігації
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
