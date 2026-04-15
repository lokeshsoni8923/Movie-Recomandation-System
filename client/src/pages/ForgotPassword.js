import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return setError('Passwords do not match');
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email: form.email, newPassword: form.newPassword });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-netflix-dark">
      <div className="absolute inset-0">
        <img
          src="https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-ecd7979cc88b/a3873901-5b7c-46eb-b9fa-12fea5197bd3/IN-en-20231016-popsignuptwoweeks-perspective_alpha_website_large.jpg"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-netflix-dark via-black/80 to-netflix-dark" />
      </div>

      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-netflix-red/10 rounded-full blur-3xl pointer-events-none" />

      <div className="absolute top-6 left-6 sm:top-8 sm:left-10">
        <Link to="/" className="text-netflix-red font-black text-3xl tracking-tighter">
          CINE<span className="text-white">AI</span>
        </Link>
      </div>

      <div className="relative z-10 w-full max-w-sm sm:max-w-md mx-4 animate-fadeInUp">
        <div className="glass rounded-2xl p-8 sm:p-10 shadow-2xl">
          <h1 className="text-white text-3xl sm:text-4xl font-black mb-1">Reset Password</h1>
          <p className="text-gray-400 text-sm mb-8">Enter your email and a new password</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email address"
              required
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
            />
            <input
              type="password"
              placeholder="New password"
              required
              minLength={6}
              value={form.newPassword}
              onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
            />
            <input
              type="password"
              placeholder="Confirm new password"
              required
              value={form.confirmPassword}
              onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
            />

            {error && (
              <div className="bg-netflix-red/20 border border-netflix-red/40 text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-netflix-red text-white font-bold py-3.5 rounded-xl hover:bg-red-700 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 mt-1 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </>
              ) : 'Update Password'}
            </button>
          </form>

          <p className="text-gray-500 text-sm mt-6 text-center">
            <Link to="/login" className="text-white font-semibold hover:text-netflix-red transition-colors">
              ← Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
