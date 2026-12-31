import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Compass, MapPin } from 'lucide-react';

const SEASONS = ['Winter Snow', 'Summer Peak', 'Off-Season'];

const DESTINATIONS = [
  {
    name: 'Nathia Gali',
    region: 'Galyat · 8,200 ft',
    tagline: 'Snowbound lodges, cedar trails & calm winter nights',
    video: '/videos/nathia-gali.mp4',
  },
  {
    name: 'Murree',
    region: 'Punjab Hills · 7,517 ft',
    tagline: 'Misty pine ridges, rolling fog & weekend escapes',
    video: '/videos/murree.mp4',
  },
  {
    name: 'Naran',
    region: 'Kaghan Valley · 7,904 ft',
    tagline: 'Glacier streams, alpine meadows & basecamp stays',
    video: '/videos/naran.mp4',
  },
  {
    name: 'Kaghan',
    region: 'Mansehra · 8,200 ft',
    tagline: 'Cloud-wrapped ridges, hidden lakes & mountain roads',
    video: '/videos/kaghan.mp4',
  },
];

export default function Home({ season, setSeason }) {
  const navigate = useNavigate();
  const [activeDest, setActiveDest] = useState(DESTINATIONS[0]);

  const openDestination = (name) => {
    navigate(`/explore?destination=${encodeURIComponent(name)}&season=${encodeURIComponent(season)}`);
  };

  return (
    <main>
      <section className="hero">
        <AnimatePresence mode="wait">
          <motion.video
            key={activeDest.name}
            src={activeDest.video}
            autoPlay
            loop
            muted
            playsInline
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="hero-media"
          />
        </AnimatePresence>
        <div className="hero-scrim" />

        <div className="hero-content">
          <motion.div
            key={`kicker-${activeDest.name}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="hero-kicker"
          >
            <MapPin size={13} />
            <span>Live View · {activeDest.name} ({activeDest.region})</span>
          </motion.div>

          <motion.h1
            key={`title-${activeDest.name}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="hero-title serif"
          >
            {activeDest.name}
          </motion.h1>

          <motion.p
            key={`sub-${activeDest.name}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="hero-sub"
          >
            {activeDest.tagline}. Real traveler median rates with zero inflated averages.
          </motion.p>

          <div className="pill-row" style={{ marginBottom: 24 }}>
            {SEASONS.map((s) => (
              <button
                key={s}
                className={`season-pill ${season === s ? 'active' : ''}`}
                onClick={() => setSeason(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 999 }}
              onClick={() => openDestination(activeDest.name)}
            >
              <Compass size={16} />
              <span>Explore {activeDest.name} Rates</span>
              <ArrowUpRight size={16} />
            </motion.button>
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 3,
            width: 'min(1040px, 94%)',
            marginTop: 52,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          {DESTINATIONS.map((dest) => {
            const isActive = activeDest.name === dest.name;
            return (
              <motion.div
                key={dest.name}
                onMouseEnter={() => setActiveDest(dest)}
                onClick={() => openDestination(dest.name)}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
                style={{
                  padding: '16px 18px',
                  borderRadius: 14,
                  textAlign: 'left',
                  cursor: 'pointer',
                  backdropFilter: 'blur(16px)',
                  background: isActive ? 'rgba(15, 26, 43, 0.8)' : 'rgba(7, 13, 24, 0.45)',
                  border: isActive ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.16)',
                }}
              >
                <div className="postcard-tag" style={{ marginBottom: 4 }}>{dest.region}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="serif" style={{ fontSize: '1.55rem', fontWeight: 600 }}>{dest.name}</span>
                  <ArrowUpRight size={17} color={isActive ? 'var(--accent)' : '#cbd5e1'} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </main>
  );
}