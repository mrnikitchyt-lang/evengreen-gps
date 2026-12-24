import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import MapView from './components/MapView';

export default function App() {
  const [players, setPlayers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [clickedCoords, setClickedCoords] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);

  // 1. Завантаження живих гравців кожні 3 секунди
  const fetchPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data.players) setPlayers(data.players);
    } catch (e) {
      console.error(e);
    }
  };

  // 2. Завантаження міст та станцій метро з Supabase
  const fetchLocations = async () => {
    const { data, error } = await supabase.from('locations').select('*');
    if (!error && data) setLocations(data);
  };

  useEffect(() => {
    fetchPlayers();
    fetchLocations();
    const timer = setInterval(fetchPlayers, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Верхня панель статусу */}
      <div style={{ background: '#1e222a', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333' }}>
        <span style={{ fontWeight: 'bold', fontSize: '16px' }}>🧭 Evengreen GPS</span>
        <span style={{ color: '#4ade80', fontSize: '14px', fontWeight: 'bold' }}>● Онлайн: {players.length}</span>
      </div>

      {/* Поле 2D-карти */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapView
          players={players}
          locations={locations}
          onMapClick={(coords) => setClickedCoords(coords)}
          selectedTarget={selectedTarget}
          onSelectTarget={(target) => setSelectedTarget(target)}
        />
      </div>

      {/* Нижня інформаційна панель для телефону */}
      <div style={{ background: '#1e222a', padding: '12px 14px', borderTop: '1px solid #333', fontSize: '14px' }}>
        {selectedTarget ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              🎯 Ціль: <strong>{selectedTarget.name}</strong> ({Math.round(selectedTarget.x)}, {Math.round(selectedTarget.z)})
            </div>
            <button onClick={() => setSelectedTarget(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 10px' }}>
              Скинути
            </button>
          </div>
        ) : clickedCoords ? (
          <div>
            📍 Клік по карті: <strong>X: {clickedCoords.x}, Z: {clickedCoords.z}</strong>
          </div>
        ) : (
          <div style={{ color: '#9ca3af' }}>
            Натисніть на карту для координат або на зелену точку гравця
          </div>
        )}
      </div>
    </div>
  );
}
