import { useState, useEffect } from 'react';
import type { Departure, Message } from './types';
import { DepartureRow } from './components/DepartureRow';
import { AlertTicker } from './components/AlertTicker';
import { StationSearch } from './components/StationSearch';
import { FilterBar } from './components/FilterBar';
import { PresetControls, type DashboardState } from './components/PresetControls';
import './App.css';

function App() {
  const [stationName, setStationName] = useState('Münsterlandplatz');
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [alerts, setAlerts] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>(new Date().toLocaleTimeString());

  // Filter & Sort State
  const [filterText, setFilterText] = useState('');

  const [sortBy, setSortBy] = useState<'time' | 'delay' | 'line'>('time');
  const [groupBy, setGroupBy] = useState<'none' | 'destination' | 'line'>('none');

  useEffect(() => {
    // Clock
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (!stationName) return;

      setLoading(true);
      setError(null);
      try {
        // Use local proxy to avoid CORS
        const encodedStation = encodeURIComponent(stationName);
        const response = await fetch(`/api/${encodedStation}.json?hafas=VBB`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.departures) {
          setDepartures([]);
          setAlerts([]);
          setError('No data found for this station. Please try another.');
          return;
        }

        setDepartures(data.departures);
        const allMessages = (data.departures as Departure[]).flatMap(d => d.messages);
        setAlerts(allMessages);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to fetch data');
        setDepartures([]);
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 60000); // 1 minute refresh
    return () => clearInterval(interval);
  }, [stationName]);

  // Derived state: Filtered and Sorted Departures
  const filteredDepartures = departures
    .filter(d => {
      const textMatch =
        d.train.toLowerCase().includes(filterText.toLowerCase()) ||
        d.destination.toLowerCase().includes(filterText.toLowerCase());

      if (!textMatch) return false;
      if (!textMatch) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'time') {
        return a.time - b.time;
      } else if (sortBy === 'delay') {
        return (b.delay || 0) - (a.delay || 0); // Descending delay
      } else if (sortBy === 'line') {
        return a.train.localeCompare(b.train, undefined, { numeric: true });
      }
      return 0;
    });

  const renderDepartures = () => {
    if (groupBy === 'none') {
      return (
        <div className="departures-list">
          {filteredDepartures.map((dep, index) => (
            <DepartureRow key={index} departure={dep} />
          ))}
        </div>
      );
    }

    // Grouping Logic
    const groupedDepartures = filteredDepartures.reduce((acc, dep) => {
      const key = groupBy === 'destination' ? dep.destination : dep.train;
      if (!acc[key]) acc[key] = [];
      acc[key].push(dep);
      return acc;
    }, {} as Record<string, Departure[]>);

    return (
      <div className="departures-list">
        {Object.entries(groupedDepartures).map(([groupKey, groupDeps]) => (
          <div key={groupKey} className="group-section">
            <div className="group-header">{groupKey}</div>
            {groupDeps.map((dep, index) => (
              <DepartureRow key={index} departure={dep} />
            ))}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="main-header">
        <div className="header-left">
          <h1>Station Info</h1>
          <div className="station-form">
            <StationSearch
              initialValue={stationName}
              onStationSelect={setStationName}
            />
          </div>
        </div>
        <div className="clock">{currentTime}</div>
      </header>

      <main>
        {alerts.length > 0 && <AlertTicker messages={alerts} />}

        <PresetControls
          currentState={{
            stationName,
            filterText,
            sortBy,
            groupBy
          }}
          onLoad={(state) => {
            setStationName(state.stationName);
            setFilterText(state.filterText);
            setSortBy(state.sortBy);
            setGroupBy(state.groupBy);
          }}
        />

        <FilterBar
          filterText={filterText}
          onFilterTextChange={setFilterText}
          sortBy={sortBy}
          onSortChange={setSortBy}
          groupBy={groupBy}
          onGroupByChange={setGroupBy}
        />

        <div className="board-container">
          <div className="board-header">
            <span>Time</span>
            <span style={{ flex: 1, marginLeft: '1rem' }}>Destination</span>
            <span style={{ minWidth: '100px', textAlign: 'right' }}>Status</span>
          </div>

          {loading ? (
            <div className="loading-state">Loading schedule for {stationName}...</div>
          ) : error ? (
            <div className="error-state">
              <p>⚠️ {error}</p>
              <p className="text-sm">Make sure the station name is correct.</p>
            </div>
          ) : filteredDepartures.length === 0 ? (
            <div className="empty-state">No matching departures found.</div>
          ) : (
            renderDepartures()
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
