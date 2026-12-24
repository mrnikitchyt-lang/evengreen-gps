import AddLocationTab from './AddLocationTab';

export default function BottomSheet({
  activeTab,
  setActiveTab,
  players,
  locations,
  selectedTarget,
  setSelectedTarget,
  onFlyTo,
  manualX,
  setManualX,
  manualZ,
  setManualZ,
  onLocationAdded
}) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1000, background: '#181d27', borderTopLeftRadius: '20px', borderTopRightRadius: '20px', boxShadow: '0 -4px 16px rgba(0,0,0,0.6)', borderTop: '1px solid #2e3748' }}>
      <div
        onClick={() => setActiveTab(activeTab === 'closed' ? 'players' : 'closed')}
        style={{ padding: '10px 0 6px', display: 'flex', justifyContent: 'center', cursor: 'pointer' }}
      >
        <div style={{ width: '40px', height: '4px', background: '#4b5563', borderRadius: '2px' }} />
      </div>

      {selectedTarget && (
        <div style={{ margin: '0 14px 8px', padding: '8px 12px', background: '#1d4ed8', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
          <span>🧭 Ціль: <strong>{selectedTarget.name}</strong> ({Math.round(selectedTarget.x)}, {Math.round(selectedTarget.z)})</span>
          <button onClick={() => setSelectedTarget(null)} style={{ background: 'rgba(0,0,0,0.3)', color: '#fff', border: 'none', borderRadius: '8px', padding: '4px 8px' }}>✕</button>
        </div>
      )}

      {activeTab !== 'closed' && (
        <div style={{ height: '185px', overflowY: 'auto', padding: '4px 16px 12px' }}>
          {activeTab === 'players' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '13px', color: '#9ca3af', fontWeight: '600' }}>Гравці онлайн ({players.length})</div>
              {players.map((p) => (
                <div
                  key={p.uuid}
                  onClick={() => onFlyTo({ x: p.position.x, z: p.position.z })}
                  style={{ background: '#222936', padding: '10px 12px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>🟢 {p.name}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>X: {Math.round(p.position.x)} • Z: {Math.round(p.position.z)}</div>
                  </div>
                  <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '600' }}>Показати →</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'places' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '13px', color: '#9ca3af', fontWeight: '600' }}>Збережені точки ({locations.length})</div>
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  onClick={() => onFlyTo({ x: loc.x, z: loc.z })}
                  style={{ background: '#222936', padding: '10px 12px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                      {loc.type === 'metro' ? '🚇' : loc.type === 'city' ? '🏙️' : '📍'} {loc.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>X: {Math.round(loc.x)} • Z: {Math.round(loc.z)}</div>
                  </div>
                  <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: '600' }}>Знайти →</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'add' && (
            <AddLocationTab
              manualX={manualX}
              setManualX={setManualX}
              manualZ={manualZ}
              setManualZ={setManualZ}
              onSuccess={onLocationAdded}
            />
          )}
        </div>
      )}

      <div style={{ display: 'flex', borderTop: '1px solid #2e3748', padding: '6px 0 8px', background: '#131720' }}>
        <button onClick={() => setActiveTab('players')} style={{ flex: 1, background: 'transparent', border: 'none', color: activeTab === 'players' ? '#38bdf8' : '#9ca3af', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '11px', fontWeight: '600' }}>
          <span style={{ fontSize: '18px' }}>📍</span>Поруч
        </button>
        <button onClick={() => setActiveTab('places')} style={{ flex: 1, background: 'transparent', border: 'none', color: activeTab === 'places' ? '#38bdf8' : '#9ca3af', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '11px', fontWeight: '600' }}>
          <span style={{ fontSize: '18px' }}>🔖</span>Місця
        </button>
        <button onClick={() => setActiveTab('add')} style={{ flex: 1, background: 'transparent', border: 'none', color: activeTab === 'add' ? '#38bdf8' : '#9ca3af', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '11px', fontWeight: '600' }}>
          <span style={{ fontSize: '18px' }}>⊕</span>Додати
        </button>
      </div>
    </div>
  );
}
