import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import MapView from './components/MapView';
import TopSearch from './components/TopSearch';
import BottomSheet from './components/BottomSheet';

export default function App() {
  const [players, setPlayers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [clickedCoords, setClickedCoords] = useState(null);
  const [flyCoords, setFlyCoords] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [activeTab, setActiveTab] = useState('players');
  const [manualX, setManualX] = useState('');
  const [manualZ, setManualZ] = useState('');

  const fetchPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data.players) setPlayers(data.players);
    } catch (e) {}
  };

  const fetchLocations = async () => {
    const { data } = await supabase.from('locations').select('*').order('created_at', { ascending: false });
    if (data) setLocations(data);
  };

  useEffect(() => {
    fetchPlayers();
    fetchLocations();
    const timer = setInterval(fetchPlayers, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleMapClick = (coords) => {
    setClickedCoords(coords);
    setManualX(String(coords.x));
    setManualZ(String(coords.z));
    setActiveTab('add');
  };

  const filteredPlayers = players.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredLocations = locations.filter((l) => l.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100vw', overflow: 'hidden', background: '#11141a' }}>
      <MapView
        players={players}
        locations={locations}
        clickedCoords={clickedCoords}
        flyCoords={flyCoords}
        onMapClick={handleMapClick}
        onSelectTarget={setSelectedTarget}
      />

      <TopSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        playersCount={filteredPlayers.length}
        placesCount={filteredLocations.length}
        onSelectTab={setActiveTab}
      />

      <button
        onClick={() => setFlyCoords({ x: 0, z: 0 })}
        style={{
          position: 'absolute',
          right: '14px',
          bottom: activeTab === 'closed' ? '76px' : '270px',
          zIndex: 1000,
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: '#1e2430',
          color: '#38bdf8',
          border: '1px solid #2e3748',
          fontSize: '18px'
        }}
      >
        🎯
      </button>

      <BottomSheet
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        players={filteredPlayers}
        locations={filteredLocations}
        selectedTarget={selectedTarget}
        setSelectedTarget={setSelectedTarget}
        onFlyTo={setFlyCoords}
        manualX={manualX}
        setManualX={setManualX}
        manualZ={manualZ}
        setManualZ={setManualZ}
        onLocationAdded={(coords) => {
          setClickedCoords(null);
          setFlyCoords(coords);
          setActiveTab('places');
          fetchLocations();
        }}
      />
    </div>
  );
}
