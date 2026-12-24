import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AddLocationTab({ manualX, setManualX, manualZ, setManualZ, onSuccess }) {
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('poi');
  const [createdCount, setCreatedCount] = useState(() =>
    Number(localStorage.getItem('evengreen_created_count') || 0)
  );

  const handleCreate = async () => {
    if (createdCount >= 3) {
      alert('Ви вже використали ліміт у 3 безкоштовні мітки!');
      return;
    }
    const x = Number(manualX);
    const z = Number(manualZ);

    if (!newName.trim() || isNaN(x) || isNaN(z)) {
      alert('Введіть назву та виберіть точку на карті!');
      return;
    }

    const { error } = await supabase.from('locations').insert([{
      name: newName.trim(),
      type: newType,
      x,
      z
    }]);

    if (error) {
      alert('Помилка: ' + error.message);
    } else {
      const next = createdCount + 1;
      setCreatedCount(next);
      localStorage.setItem('evengreen_created_count', String(next));
      setNewName('');
      onSuccess({ x, z });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
        <span style={{ color: '#9ca3af', fontWeight: '600' }}>Нова мітка (клік на карту або X/Z)</span>
        <span style={{ color: createdCount >= 3 ? '#ef4444' : '#4ade80', fontWeight: 'bold' }}>
          Залишилось: {3 - createdCount}/3
        </span>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          type="text"
          placeholder="Назва (напр. Спавн)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          style={{ flex: 1, background: '#222936', color: '#fff', border: '1px solid #374151', borderRadius: '10px', padding: '8px', fontSize: '13px' }}
        />
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
          style={{ background: '#222936', color: '#fff', border: '1px solid #374151', borderRadius: '10px', padding: '8px', fontSize: '13px' }}
        >
          <option value="poi">📍 Мітка</option>
          <option value="metro">🚇 Метро</option>
          <option value="city">🏙️ Місто</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          type="number"
          placeholder="X"
          value={manualX}
          onChange={(e) => setManualX(e.target.value)}
          style={{ width: '50%', background: '#222936', color: '#fff', border: '1px solid #374151', borderRadius: '10px', padding: '8px', fontSize: '13px' }}
        />
        <input
          type="number"
          placeholder="Z"
          value={manualZ}
          onChange={(e) => setManualZ(e.target.value)}
          style={{ width: '50%', background: '#222936', color: '#fff', border: '1px solid #374151', borderRadius: '10px', padding: '8px', fontSize: '13px' }}
        />
      </div>

      <button
        onClick={handleCreate}
        disabled={createdCount >= 3}
        style={{
          background: createdCount >= 3 ? '#4b5563' : '#2563eb',
          color: '#fff',
          border: 'none',
          borderRadius: '10px',
          padding: '9px',
          fontWeight: 'bold',
          fontSize: '13px'
        }}
      >
        {createdCount >= 3 ? 'Ліміт 3 міток вичерпано' : '+ Опублікувати на карті'}
      </button>
    </div>
  );
}
