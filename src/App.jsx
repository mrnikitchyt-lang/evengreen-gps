import { useState, useEffect } from 'react';

export default function App() {
  const [players, setPlayers] = useState([]);
  const [status, setStatus] = useState('Завантаження гравців...');

  const fetchPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data.players) {
        setPlayers(data.players);
        setStatus(`Онлайн: ${data.players.length}`);
      } else {
        setStatus('Помилка даних від сервера');
      }
    } catch (e) {
      setStatus('Помилка з’єднання з API');
    }
  };

  useEffect(() => {
    fetchPlayers();
    const timer = setInterval(fetchPlayers, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>🧭 Evengreen GPS (Тест зв'язку)</h2>
      <p style={{ color: '#4ade80', fontWeight: 'bold' }}>{status}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {players.map((p) => (
          <div key={p.uuid} style={{ background: '#222', padding: '12px', borderRadius: '8px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{p.name}</div>
            <div style={{ color: '#aaa', fontSize: '14px', marginTop: '4px' }}>
              X: {Math.round(p.position.x)} | Y: {Math.round(p.position.y)} | Z: {Math.round(p.position.z)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
