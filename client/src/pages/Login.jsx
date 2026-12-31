import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import api from '../api';

export default function Login({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { name, email, password } : { email, password };
      const { data } = await api.post(endpoint, payload);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      navigate('/explore');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <motion.div
      className="container"
      style={{ maxWidth: 460 }}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <button onClick={() => navigate(-1)} className="back-btn">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="panel">
        <h1 className="serif" style={{ fontSize: '2.2rem', marginBottom: 6 }}>
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="meta-line" style={{ marginBottom: 20 }}>
          {isRegister ? 'Join to submit real price reports and save trips.' : 'Login to submit price reports and save trips.'}
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          {isRegister && (
            <input className="input" placeholder="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input className="input" type="email" placeholder="Email Address" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="btn-primary">{isRegister ? 'Register' : 'Login'}</button>
          {error && <div className="error-msg">{error}</div>}
        </form>

        <button className="btn-ghost" style={{ width: '100%', marginTop: 14 }} onClick={() => setIsRegister((prev) => !prev)}>
          {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
        </button>
      </div>
    </motion.div>
  );
}