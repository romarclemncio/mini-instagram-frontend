import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import { Spinner } from '../components/ui/Spinner';

export function RegisterPage() {
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    username: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed. Please try again.';
      showToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white border border-gray-200 rounded-xl p-8 mb-4">
          <h1 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
            Instagram
          </h1>
          <p className="text-center text-gray-500 text-sm font-semibold mb-6">
            Sign up to see photos and videos from your friends.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email address"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-400 focus:bg-white transition-colors"
              autoComplete="email"
              required
            />
            <input
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Full name"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-400 focus:bg-white transition-colors"
              autoComplete="name"
              required
            />
            <input
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="Username"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-400 focus:bg-white transition-colors"
              autoComplete="username"
              required
            />
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-gray-400 focus:bg-white transition-colors"
              autoComplete="new-password"
              required
              minLength={6}
            />

            <p className="text-xs text-gray-400 text-center">
              By signing up, you agree to our Terms and Privacy Policy.
            </p>

            <button
              type="submit"
              disabled={isLoading || !form.email || !form.fullName || !form.username || !form.password}
              className="w-full py-2.5 bg-blue-500 text-white font-semibold rounded-lg text-sm hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? <Spinner size="sm" /> : 'Sign up'}
            </button>
          </form>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center text-sm">
          Have an account?{' '}
          <Link to="/login" className="text-blue-500 font-semibold hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
