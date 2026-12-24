export default function TopSearch({
  searchQuery,
  setSearchQuery,
  playersCount,
  placesCount,
  onSelectTab
}) {
  return (
    <div style={{ position: 'absolute', top: '12px', left: '12px', right: '12px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ background: '#1e2430', borderRadius: '28px', padding: '10px 16px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', border: '1px solid #2e3748' }}>
        <span style={{ marginRight: '10px', fontSize: '16px' }}>🧭</span>
        <input
          type="text"
          placeholder="Пошук гравця, метро або міста..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '15px', outline: 'none' }}
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} style={{ background: 'transparent', border: 'none', color: '#9ca3af', fontSize: '16px' }}>✕</button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
        <button
          onClick={() => onSelectTab('players')}
          style={{ background: '#1e2430', color: '#fff', border: '1px solid #2e3748', borderRadius: '18px', padding: '6px 12px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}
        >
          🟢 Гравці ({playersCount})
        </button>
        <button
          onClick={() => onSelectTab('places')}
          style={{ background: '#1e2430', color: '#fff', border: '1px solid #2e3748', borderRadius: '18px', padding: '6px 12px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}
        >
          🚇 Місця ({placesCount})
        </button>
      </div>
    </div>
  );
}
