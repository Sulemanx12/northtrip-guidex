import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, X } from 'lucide-react';
import api from '../api';

const DESTINATION_VIDEOS = {
  All: '/videos/nathia-gali.mp4',
  Murree: '/videos/murree.mp4',
  'Nathia Gali': '/videos/nathia-gali.mp4',
  Naran: '/videos/naran.mp4',
  Kaghan: '/videos/kaghan.mp4',
};

const DEFAULT_IMAGES = {
  stay: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  food: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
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

  // Add Place Modal State
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    destination: 'Murree',
    type: 'food',
    season: 'Winter Snow',
    pricePkr: '',
    description: '',
    imageUrl: '',
    mapsUrl: '',
  });
  const [formMsg, setFormMsg] = useState({ error: '', success: '' });
  const [submitting, setSubmitting] = useState(false);

  const isLoggedIn = Boolean(localStorage.getItem('token'));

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

  useEffect(() => {
    fetchPlaces();
  }, [destination, type, season, maxPrice]);

  const handleOpenAdd = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    setFormMsg({ error: '', success: '' });
    setForm((prev) => ({
      ...prev,
      destination: destination !== 'All' ? destination : 'Murree',
      season: season !== 'All' ? season : 'Winter Snow',
    }));
    setShowModal(true);
  };

  const handleAddPlace = async (e) => {
    e.preventDefault();
    setFormMsg({ error: '', success: '' });
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        destination: form.destination,
        type: form.type,
        season: form.season,
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim() || DEFAULT_IMAGES[form.type],
        mapsUrl:
          form.mapsUrl.trim() ||
          `https://maps.google.com/?q=${encodeURIComponent(form.name + ' ' + form.destination)}`,
        medianPricePkr: Number(form.pricePkr) || 0,
        initialPricePkr: Number(form.pricePkr) || 0,
      };

      const { data } = await api.post('/places', payload);

      // Agar initial price backend auto-create na kare, toh 1 report bhi add kar do
      if (Number(form.pricePkr) > 0 && data?._id && (!data.reportCount || data.reportCount === 0)) {
        try {
          await api.post(`/places/${data._id}/reports`, {
            pricePkr: Number(form.pricePkr),
            season: form.season,
            note: 'Initial rate when adding this place',
          });
        } catch {
          // ignore if backend already handled it
        }
      }

      setFormMsg({ error: '', success: 'Place added! Refreshing list...' });
      setForm({
        name: '',
        destination: form.destination,
        type: form.type,
        season: form.season,
        pricePkr: '',
        description: '',
        imageUrl: '',
        mapsUrl: '',
      });
      await fetchPlaces();
      setTimeout(() => setShowModal(false), 700);
    } catch (err) {
      setFormMsg({
        error: err.response?.data?.message || 'Could not add place. Check backend POST /api/places route.',
        success: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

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

        {/* Action Row: Count + Add New Place */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          <span className="meta-line" style={{ margin: 0 }}>
            Showing <strong style={{ color: '#f8fafc' }}>{places.length}</strong> verified spots
          </span>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenAdd}
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={16} />
            <span>{isLoggedIn ? 'Add New Place' : 'Login to Add Place'}</span>
          </motion.button>
        </div>

        {loading ? (
          <div className="empty-state">Loading places...</div>
        ) : places.length === 0 ? (
          <div className="empty-state">
            No places matched these filters yet. Be the first to add one!
          </div>
        ) : (
          <div className="grid-3">
            {places.map((place, idx) => (
              <motion.div
                key={place._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
              >
                <Link to={`/places/${place._id}`} className="place-card">
                  <img
                    src={place.imageUrl || DEFAULT_IMAGES[place.type] || DEFAULT_IMAGES.stay}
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

      {/* Add Place Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'rgba(4, 8, 16, 0.78)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 18,
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="panel"
              style={{ width: 'min(520px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 className="serif" style={{ fontSize: '2rem' }}>Add a Local Spot</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn-ghost"
                  style={{ padding: 6, display: 'inline-flex' }}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="meta-line" style={{ marginBottom: 16 }}>
                Share a real budget hotel, dhaba, or local food spot you found to help other travelers.
              </p>

              <form onSubmit={handleAddPlace} style={{ display: 'grid', gap: 12 }}>
                <input
                  className="input"
                  required
                  placeholder="Place name (e.g. Chacha Shinwari Dhaba)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <select
                    className="select"
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  >
                    <option value="Murree">Murree</option>
                    <option value="Nathia Gali">Nathia Gali</option>
                    <option value="Naran">Naran</option>
                    <option value="Kaghan">Kaghan</option>
                  </select>

                  <select
                    className="select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="food">Food</option>
                    <option value="stay">Stay</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <select
                    className="select"
                    value={form.season}
                    onChange={(e) => setForm({ ...form, season: e.target.value })}
                  >
                    <option value="Winter Snow">Winter Snow</option>
                    <option value="Summer Peak">Summer Peak</option>
                    <option value="Off-Season">Off-Season</option>
                  </select>

                  <input
                    className="input tabular"
                    type="number"
                    min="50"
                    required
                    placeholder="Price Paid (PKR)"
                    value={form.pricePkr}
                    onChange={(e) => setForm({ ...form, pricePkr: e.target.value })}
                  />
                </div>

                <input
                  className="input"
                  required
                  placeholder="Short description (what's good & budget-friendly here)"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />

                <input
                  className="input"
                  type="url"
                  placeholder="Image URL (optional — auto photo if blank)"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />

                <input
                  className="input"
                  type="url"
                  placeholder="Google Maps link (optional)"
                  value={form.mapsUrl}
                  onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                />

                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Publish Place'}
                </button>

                {formMsg.error && <div className="error-msg">{formMsg.error}</div>}
                {formMsg.success && <div className="success-msg">{formMsg.success}</div>}
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}