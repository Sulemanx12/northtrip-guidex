import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import api from '../api';

const DESTINATION_VIDEOS = {
  All: '/videos/nathia-gali.mp4',
  Murree: '/videos/murree.mp4',
  'Nathia Gali': '/videos/nathia-gali.mp4',
  Naran: '/videos/naran.mp4',
  Kaghan: '/videos/kaghan.mp4',
};

export default function Explore({ defaultSeason }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [destination, setDestination] = useState(searchParams.get('destination') || 'All');
  const [type, setType] = useState('All');
  const [season, setSeason] = useState(searchParams.get('season') || defaultSeason || 'All');
  const [maxPrice, setMaxPrice] = useState('');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlaces = async () => {
      setLoading(true);
      try {
        const params = {};
        if (destination !== 'All') params.destination = destination;
        if (type !== 'All') params.type = type;
        if (season !== 'All') params.season = season;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/places', { params });
        setPlaces(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, [destination, type, season, maxPrice]);

  const bannerVideo = DESTINATION_VIDEOS[destination] || DESTINATION_VIDEOS.All;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
      <section className="explore-banner">
        <AnimatePresence mode="wait">
          <motion.video
            key={bannerVideo}
            src={bannerVideo}
            autoPlay
            loop
            muted
            playsInline
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="hero-media"
          />
        </AnimatePresence>
        <div className="hero-scrim" />

        <motion.div
          key={destination + season}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'relative', zIndex: 2, maxWidth: 1180, width: '100%', padding: '0 6%' }}
        >
          <button onClick={() => navigate('/')} className="back-btn">
            <ArrowLeft size={15} /> Back to Home
          </button>
          <div className="postcard-tag">{season === 'All' ? 'All Seasons' : season}</div>
          <h1
            className="serif"
            style={{
              fontSize: 'clamp(2.8rem, 5.5vw, 4.4rem)',
              lineHeight: 1.05,
              textShadow: '0 6px 28px rgba(0,0,0,0.65)',
            }}
          >
            {destination === 'All' ? 'Explore Northern Pakistan' : destination}
          </h1>
          <p className="meta-line" style={{ color: 'rgba(248,250,252,0.9)', marginTop: 8, textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
            Outlier-proof median rates from real traveler reports.
          </p>
        </motion.div>
      </section>

      <div className="container" style={{ paddingTop: 32 }}>
        <div className="filter-bar">
          <select className="select" value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="All">All Destinations</option>
            <option value="Murree">Murree</option>
            <option value="Nathia Gali">Nathia Gali</option>
            <option value="Naran">Naran</option>
            <option value="Kaghan">Kaghan</option>
          </select>

          <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="stay">Stay</option>
            <option value="food">Food</option>
          </select>

          <select className="select" value={season} onChange={(e) => setSeason(e.target.value)}>
            <option value="All">All Seasons</option>
            <option value="Winter Snow">Winter Snow</option>
            <option value="Summer Peak">Summer Peak</option>
            <option value="Off-Season">Off-Season</option>
          </select>

          <input
            className="input tabular"
            type="number"
            placeholder="Max PKR (e.g. 4500)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty-state">Loading places...</div>
        ) : places.length === 0 ? (
          <div className="empty-state">
            No places matched these filters yet. Seed or add a listing to see median rates here.
          </div>
        ) : (
          <div className="grid-3">
            {places.map((place, idx) => (
              <motion.div
                key={place._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <Link to={`/places/${place._id}`} className="place-card">
                  <img
                    src={place.imageUrl || 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80'}
                    alt={place.name}
                  />
                  <div className="card-body">
                    <h3 className="serif" style={{ fontSize: '1.45rem' }}>{place.name}</h3>
                    <p className="meta-line">
                      {place.destination} · {place.type === 'stay' ? 'Stay' : 'Food'} · {place.reportCount} reports
                    </p>
                    <span className="badge">{place.season}</span>
                    <div className="price-hero tabular">
                      Median Rs. {Number(place.medianPricePkr || 0).toLocaleString()}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}