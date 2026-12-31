import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Explore from './pages/Explore';
import PlaceDetail from './pages/PlaceDetail';
import Planner from './pages/Planner';
import Login from './pages/Login';

export const SEASON_ACCENTS = {
  'Winter Snow': '#7DD3FC',
  'Summer Peak': '#34D399',
  'Off-Season': '#FBBF24',
};

export default function App() {
  const [season, setSeason] = useState('Winter Snow');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', SEASON_ACCENTS[season]);
  }, [season]);

  return (
    <BrowserRouter>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={<Home season={season} setSeason={setSeason} />} />
        <Route path="/explore" element={<Explore defaultSeason={season} />} />
        <Route path="/places/:id" element={<PlaceDetail user={user} season={season} />} />
        <Route path="/planner" element={<Planner user={user} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
      </Routes>
    </BrowserRouter>
  );
}