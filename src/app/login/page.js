'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#031028] flex justify-center items-center p-4">
      <div className="bg-[#0a192f] p-8 rounded-2xl w-full max-w-md border border-gray-800 shadow-xl">
        <h2 className="text-3xl font-bold text-white text-center mb-2">Tizimga kirish</h2>
        <p className="text-gray-400 text-center mb-6">TopKey hisobingizga kiring</p>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#031028] border border-gray-700 text-white p-3 rounded-lg focus:outline-none focus:border-blue-500"
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Parol</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#031028] border border-gray-700 text-white p-3 rounded-lg focus:outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>
          
          {/* PAROLNI TIKLASH HAVOLASI SHU YERDA */}
          <div className="text-right">
            <Link href="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 hover:underline">
              Parolni unutdingizmi?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Akkauntingiz yo'qmi? <Link href="/register" className="text-blue-400 hover:underline">Ro'yxatdan o'tish</Link>
        </p>
      </div>
    </div>
  );
          }
