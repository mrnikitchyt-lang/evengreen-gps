import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import MapView from './components/MapView';

export default function App() {
  const [players, setPlayers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const [clickedCoords, setClickedCoords] = useState(null);
  const [flyCoords, setFlyCoords] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);

  // Стан авторизації та панелі картографа
  const [user, setUser] = useState(null);
  const [showMapper, setShowMapper] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Поля для додавання нової точки
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('metro');
  const [metroLine, setMetroLine] = useState('Синя');

  const fetchPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data.players) setPlayers(data.players);
    } catch (e) {}
  };

  const fetchMapData = async () => {
    const [locRes, nodesRes, edgesRes] = await Promise.all([
      supabase.from('locations').select('*'),
      supabase.from('graph_nodes').select('*'),
      supabase.from('graph_edges').select('*')
    ]);
    if (locRes.data) setLocations(locRes.data);
    if (nodesRes.data) setNodes(nodesRes.data);
    if (edgesRes.data) setEdges(edgesRes.data);
  };

  useEffect(() => {
    fetchPlayers();
    fetchMapData();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const timer = setInterval(fetchPlayers, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert('Помилка входу: ' + error.message);
    else setUser(data.user);
  };

  const handleAddLocation = async () => {
    if (!clickedCoords || !newName.trim()) {
      alert('Клікніть по карті та введіть назву!');
      return;
    }
    const { error } = await supabase.from('locations').insert([{
      name: newName.trim(),
      type: newType,
      x: clickedCoords.x,
      z: clickedCoords.z,
      metro_line: newType === 'metro' ? metroLine : null
    }]);

    if (error) {
      alert('Помилка збереження: ' + error.message);
    } else {
      setNewName('');
      setClickedCoords(null);
      fetchMapData();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Верхня панель */}
      <div style={{ background: '#1e222a', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333' }}>
        <span style={{ fontWeight: 'bold', fontSize: '15px' }}>🧭 Evengreen GPS</span>
        <button
          onClick={() => setShowMapper(!showMapper)}
          style={{ background: showMapper ? '#38bdf8' : '#334155', color: showMapper ? '#000' : '#fff', border: 'none', borderRadius: '6px', padding: '5px 10px', fontWeight: 'bold', fontSize: '13px' }}
        >
          🛠️ Картограф
        </button>
      </div>

      {/* Горизонтальна стрічка гравців онлайн (клік = переліт камери) */}
      <div style={{ background: '#16181d', padding: '6px 10px', display: 'flex', gap: '6px', overflowX: 'auto', borderBottom: '1px solid #2a2e38' }}>
        <span style={{ color: '#4ade80', fontSize: '12px', alignSelf: 'center', whiteSpace: 'nowrap' }}>● Онлайн ({players.length}):</span>
        {players.map((p) => (
          <button
            key={p.uuid}
            onClick={() => setFlyCoords({ x: p.position.x, z: p.position.z })}
            style={{ background: '#262b36', color: '#fff', border: '1px solid #3b4252', borderRadius: '14px', padding: '3px 10px', fontSize: '12px', whiteSpace: 'nowrap' }}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Панель картографа (відкривається кнопкою зверху) */}
      {showMapper && (
        <div style={{ background: '#1e293b', padding: '12px', borderBottom: '1px solid #38bdf8', fontSize: '13px' }}>
          {!user ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontWeight: 'bold' }}>Вхід для адміністратора:</div>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '6px', borderRadius: '4px', border: 'none' }} />
              <input type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '6px', borderRadius: '4px', border: 'none' }} />
              <button type="submit" style={{ background: '#4ade80', color: '#000', fontWeight: 'bold', padding: '6px', border: 'none', borderRadius: '4px' }}>Увійти</button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#4ade80' }}>✓ Режим редагування активний</span>
                <button onClick={() => { supabase.auth.signOut(); setUser(null); }} style={{ background: 'transparent', color: '#94a3b8', border: 'none', textDecoration: 'underline' }}>Вийти</button>
              </div>
              <div>Обрана точка на карті: <strong>{clickedCoords ? `X: ${clickedCoords.x}, Z: ${clickedCoords.z}` : 'Клікніть по карті!'}</strong></div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  placeholder="Назва міста або станції"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{ flex: 1, padding: '6px', borderRadius: '4px', border: 'none' }}
                />
                <select value={newType} onChange={(e) => setNewType(e.target.value)} style={{ padding: '6px', borderRadius: '4px' }}>
                  <option value="metro">🚇 Метро</option>
                  <option value="city">🏙️ Місто</option>
                  <option value="poi">📍 Мітка</option>
                </select>
              </div>
              {newType === 'metro' && (
                <input
                  type="text"
                  placeholder="Назва гілки (напр. Червона)"
                  value={metroLine}
                  onChange={(e) => setMetroLine(e.target.value)}
                  style={{ padding: '6px', borderRadius: '4px', border: 'none' }}
                />
              )}
              <button onClick={handleAddLocation} style={{ background: '#38bdf8', color: '#000', fontWeight: 'bold', padding: '8px', border: 'none', borderRadius: '4px' }}>
                + Зберегти точку в базу
              </button>
            </div>
          )}
        </div>
      )}

      {/* Карта */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapView
          players={players}
          locations={locations}
          nodes={nodes}
          edges={edges}
          clickedCoords={clickedCoords}
          flyCoords={flyCoords}
          onMapClick={(coords) => setClickedCoords(coords)}
          onSelectTarget={(target) => setSelectedTarget(target)}
        />
      </div>

      {/* Нижня панель */}
      <div style={{ background: '#1e222a', padding: '10px 12px', borderTop: '1px solid #333', fontSize: '13px' }}>
        {selectedTarget ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>🎯 Ціль: <strong>{selectedTarget.name}</strong> ({Math.round(selectedTarget.x)}, {Math.round(selectedTarget.z)})</span>
            <button onClick={() => setSelectedTarget(null)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 8px' }}>Скинути</button>
          </div>
        ) : (
          <span style={{ color: '#9ca3af' }}>
            {clickedCoords ? `📍 X: ${clickedCoords.x}, Z: ${clickedCoords.z}` : 'Натисніть на нік гравця зверху, щоб знайти його на карті'}
          </span>
        )}
      </div>
    </div>
  );
}
