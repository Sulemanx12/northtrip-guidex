import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import api from '../api';

export default function PlaceDetail({ user, season }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState(null);
  const [reports, setReports] = useState([]);
  const [pricePkr, setPricePkr] = useState('');
  const [reportSeason, setReportSeason] = useState(season || 'Winter Snow');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState({ error: '', success: '' });

  const loadDetail = async () => {
    try {
      const { data } = await api.get(`/places/${id}`);
      setPlace(data.place);
      setReports(data.reports);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setStatus({ error: '', success: '' });
    try {
      const { data } = await api.post(`/places/${id}/reports`, {
        pricePkr: Number(pricePkr),
        season: reportSeason,
        note,
      });
      setPlace(data.place);
      setPricePkr('');
      setNote('');
      setStatus({ error: '', success: 'Report added! Median rate updated live.' });
      loadDetail();
    } catch (err) {
      setStatus({ error: err.response?.data?.message || 'Could not submit report.', success: '' });
    }
  };

  if (!place) {
    return (
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn"><ArrowLeft size={15} /> Back</button>
        <div className="empty-state">Loading place details...</div>
      </div>
    );
  }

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

      <div className="panel" style={{ marginBottom: 24 }}>
        <span className="badge">{place.season}</span>
        <h1 className="serif" style={{ fontSize: '2.8rem', lineHeight: 1.1 }}>{place.name}</h1>
        <p className="meta-line" style={{ marginTop: 6 }}>
          {place.destination} · {place.type === 'stay' ? 'Stay' : 'Food'} · {place.reportCount} reports
        </p>
        <div className="price-hero tabular" style={{ fontSize: '2rem', margin: '12px 0' }}>
          Median Rs. {Number(place.medianPricePkr || 0).toLocaleString()}
        </div>
        <p style={{ color: 'var(--text-muted)', maxWidth: 680 }}>{place.description}</p>
        {place.mapsUrl && (
          <a href={place.mapsUrl} target="_blank" rel="noreferrer" className="btn-ghost" style={{ display: 'inline-block', marginTop: 14 }}>
            Open in Maps →
          </a>
        )}
      </div>

      <div className="two-col">
        <div className="panel">
          <h2 className="serif" style={{ fontSize: '1.7rem', marginBottom: 12 }}>Price Reports</h2>
          {reports.length === 0 ? (
            <p className="meta-line">No reports yet. Be the first to add a real rate.</p>
          ) : (
            reports.map((r) => (
              <div key={r._id} className="report-row">
                <div>
                  <div style={{ fontSize: '0.92rem' }}>{r.season}</div>
                  <div className="meta-line" style={{ margin: 0 }}>
                    {r.user?.name || 'Traveler'} · {new Date(r.reportedAt).toLocaleDateString()}
                    {r.note ? ` · ${r.note}` : ''}
                  </div>
                </div>
                <div className="tabular" style={{ fontWeight: 600 }}>Rs. {Number(r.pricePkr).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <h2 className="serif" style={{ fontSize: '1.7rem', marginBottom: 12 }}>Add Price Report</h2>
          {!user ? (
            <div>
              <p className="meta-line">Login required to submit a verified price report.</p>
              <Link to="/login" className="btn-primary" style={{ display: 'inline-block', marginTop: 8 }}>
                Login to Submit
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReportSubmit} style={{ display: 'grid', gap: 12 }}>
              <input className="input tabular" type="number" min="1" required placeholder="Actual PKR paid (e.g. 3700)" value={pricePkr} onChange={(e) => setPricePkr(e.target.value)} />
              <select className="select" value={reportSeason} onChange={(e) => setReportSeason(e.target.value)}>
                <option value="Winter Snow">Winter Snow</option>
                <option value="Summer Peak">Summer Peak</option>
                <option value="Off-Season">Off-Season</option>
              </select>
              <input className="input" type="text" placeholder="Short note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button type="submit" className="btn-primary">Submit Report</button>
              {status.error && <div className="error-msg">{status.error}</div>}
              {status.success && <div className="success-msg">{status.success}</div>}
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}