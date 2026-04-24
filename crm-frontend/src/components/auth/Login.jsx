import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(email, password);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/80 shadow-2xl ring-1 ring-white/10 backdrop-blur-lg lg:flex-row">
        <div className="relative hidden flex-1 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-10 py-14 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.35),_transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.16),_transparent_25%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <span className="inline-flex rounded-full bg-blue-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-blue-300 ring-1 ring-blue-500/15">
                CRM Experience
              </span>
              <h1 className="mt-8 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Run your sales operations from one place.
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Access leads, customers, and deals with a polished responsive experience that works beautifully on desktop and mobile.
              </p>
            </div>

            <div className="mt-10 rounded-[1.5rem] border border-white/10 bg-slate-950/80 p-6 shadow-lg shadow-slate-950/20">
              <p className="text-sm font-semibold text-slate-200">What’s included</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>• Adaptive authentication screen</li>
                <li>• Clean form validation and error feedback</li>
                <li>• Modern responsive dashboard-ready layout</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="w-full flex-1 px-6 py-10 sm:px-10 lg:px-12 lg:py-16">
          <div className="mx-auto max-w-md">
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300 ring-1 ring-white/10">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow shadow-emerald-400/20" />
                Secure sign in
              </div>
              <h2 className="mt-8 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Welcome back
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Sign in to your CRM dashboard. New here?{' '}
                <Link to="/register" className="font-semibold text-blue-400 hover:text-blue-300">
                  Create an account
                </Link>
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="rounded-[1.5rem] border border-slate-700/70 bg-slate-950/95 p-6 shadow-sm shadow-slate-950/20">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="email" className="text-sm font-medium text-slate-200">
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-2 block w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="you@example.com"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <label htmlFor="password" className="font-medium text-slate-200">
                        Password
                      </label>
                      <Link to="/forgot-password" className="text-blue-400 hover:text-blue-300">
                        Forgot password?
                      </Link>
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 block w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Enter your password"
                    />
                  </div>

                  {error && (
                    <div className="rounded-2xl bg-red-500/10 p-4 text-sm text-red-200 ring-1 ring-red-500/20">
                      <p>{error}</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:from-blue-600 hover:to-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-slate-700/70 pt-6 text-sm leading-6 text-slate-500">
              <p>
                By signing in, you agree to our{' '}
                <Link to="/terms" className="text-blue-400 hover:text-blue-300">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-blue-400 hover:text-blue-300">
                  Privacy Policy
                </Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;