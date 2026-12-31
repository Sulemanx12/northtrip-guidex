import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import api from '../api';

export default function Planner({ user }) {
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [title, setTitle] = useState('Nathia Gali Weekend');
  const [nights, setNights] = useState(2);
  const [travelers, setTravelers] = useState(4);
  const [selectedIds, setSelectedIds] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/places').then(({ data }) => setPlaces(data)).catch(console.error);
    if (user) api.get('/trips').then(({ data }) => setSavedTrips(data)).catch(console.error);
  }, [user]);

  const togglePlace = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectedPlaces = places.filter((p) => selectedIds.includes(p._id));
  const stayPerNight = selectedPlaces.filter((p) => p.type === 'stay').reduce((s, p) => s + Number(p.medianPricePkr || 0), 0);
  const foodPerDay = selectedPlaces.filter((p) => p.type === 'food').reduce((s, p) => s + Number(p.medianPricePkr || 0), 0);

  const validNights = Math.max(1, Number(nights) || 1);
  const validTravelers = Math.max(1, Number(travelers) || 1);
  const stayTotal = stayPerNight * validNights;
  const foodTotal = foodPerDay * validNights;
  const grandTotal = stayTotal + foodTotal;
  const perPerson = Math.round(grandTotal / validTravelers);

  const saveTrip = async () => {
    setMsg('');
    if (!user) return setMsg('Please login first to save this trip.');
    try {
      const { data } = await api.post('/trips', {
        title,
        places: selectedIds,
        days: validNights,
        estimatedBudget: grandTotal,
        notes: `${validTravelers} travelers · Rs. ${perPerson}/person`,
      });
      setSavedTrips((prev) => [data, ...prev]);
      setMsg('Trip saved to your account!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not save trip.');
    }
  };

  return (
    <motion.div
      className="container"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <button onClick={() => navigate(-1)} className="back-btn">
        <ArrowLeft size={15} /> Back
      </button>

      <h1 className="serif" style={{ fontSize: '2.6rem', marginBottom: 6 }}>Trip Budget Planner</h1>
      <p className="meta-line" style={{ marginBottom: 24 }}>
        Select stays and food spots to calculate your exact per-person cost.
      </p>

      <div className="two-col">
        <div className="panel" style={{ display: 'grid', gap: 16 }}>
          <input className="input" placeholder="Trip title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="meta-line">Nights</label>
              <input className="input tabular" type="number" min="1" value={nights} onChange={(e) => setNights(e.target.value)} />
            </div>
            <div>
              <label className="meta-line">Travelers</label>
              <input className="input tabular" type="number" min="1" value={travelers} onChange={(e) => setTravelers(e.target.value)} />
            </div>
          </div>

          <h3 className="serif" style={{ fontSize: '1.4rem', marginTop: 8 }}>Pick Places</h3>
          {places.length === 0 ? (
            <p className="meta-line">No places in database yet.</p>
          ) : (
            places.map((p) => (
              <label key={p._id} className="report-row" style={{ cursor: 'pointer' }}>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input type="checkbox" checked={selectedIds.includes(p._id)} onChange={() => togglePlace(p._id)} />
                  <span>{p.name} <span className="meta-line">({p.destination} · {p.type})</span></span>
                </span>
                <span className="tabular">Rs. {Number(p.medianPricePkr || 0).toLocaleString()}</span>
              </label>
            ))
          )}
        </div>

        <div className="panel" style={{ position: 'sticky', top: 90 }}>
          <h2 className="serif" style={{ fontSize: '1.8rem', marginBottom: 12 }}>Summary</h2>
          <div className="summary-row tabular"><span>Stay Total ({validNights} nights)</span><span>Rs. {stayTotal.toLocaleString()}</span></div>
          <div className="summary-row tabular"><span>Food Total ({validNights} days)</span><span>Rs. {foodTotal.toLocaleString()}</span></div>
          <div className="summary-row tabular"><span>Grand Total</span><span>Rs. {grandTotal.toLocaleString()}</span></div>
          <div className="summary-row summary-total tabular"><span>Per Person</span><span>Rs. {perPerson.toLocaleString()}</span></div>

          {user ? (
            <button onClick={saveTrip} className="btn-primary" style={{ width: '100%', marginTop: 18 }}>Save Trip</button>
          ) : (
            <Link to="/login" className="btn-primary" style={{ display: 'block', textAlign: 'center', marginTop: 18 }}>Login to Save Trip</Link>
          )}
          {msg && <div className="success-msg" style={{ marginTop: 10 }}>{msg}</div>}
        </div>
      </div>

      {savedTrips.length > 0 && (
        <div className="panel" style={{ marginTop: 28 }}>
          <h2 className="serif" style={{ fontSize: '1.7rem', marginBottom: 12 }}>Your Saved Trips</h2>
          {savedTrips.map((t) => (
            <div key={t._id} className="report-row">
              <div>
                <div>{t.title}</div>
                <div className="meta-line" style={{ margin: 0 }}>{t.notes || `${t.days} nights`}</div>
              </div>
              <div className="tabular" style={{ fontWeight: 600 }}>Rs. {Number(t.estimatedBudget || 0).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}