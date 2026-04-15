import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const getStrength = (p) => {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 6)  s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};

const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
const strengthColor = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '', username: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const strength = getStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-netflix-dark">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-ecd7979cc88b/a3873901-5b7c-46eb-b9fa-12fea5197bd3/IN-en-20231016-popsignuptwoweeks-perspective_alpha_website_large.jpg"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-netflix-dark via-black/80 to-netflix-dark" />
      </div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-netflix-red/10 rounded-full blur-3xl pointer-events-none" />

      {/* Logo */}
      <div className="absolute top-6 left-6 sm:top-8 sm:left-10">
        <Link to="/" className="text-netflix-red font-black text-3xl tracking-tighter">
          CINE<span className="text-white">AI</span>
        </Link>
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md mx-4 animate-fadeInUp">
        <div className="glass rounded-2xl p-8 sm:p-10 shadow-2xl">
          <h1 className="text-white text-3xl sm:text-4xl font-black mb-1">Create account</h1>
          <p className="text-gray-400 text-sm mb-8">Start your CineAI journey today</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              placeholder="Username"
              required
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
            />
            <input
              type="email"
              placeholder="Email address"
              required
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
            />

            <div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Password (min 6 chars)"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 px-4 py-3.5 pr-12 rounded-xl outline-none focus:border-netflix-red focus:bg-white/15 transition-all duration-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {/* Password strength */}
              {form.password && (
                <div className="mt-2 animate-fadeIn">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColor[strength] : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <p className={`text-xs ${strength >= 4 ? 'text-green-400' : strength >= 2 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {strengthLabel[strength]}
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-netflix-red/20 border border-netflix-red/40 text-red-400 text-sm px-4 py-3 rounded-xl animate-fadeIn">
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
                  Creating account...
                </>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-gray-500 text-sm mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-semibold hover:text-netflix-red transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const EyeOffIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);
