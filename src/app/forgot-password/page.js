'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Parolni tiklash havolasi emailingizga yuborildi. Iltimos, pochtangizni tekshiring.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#031028] flex justify-center items-center p-4">
      <div className="bg-[#0a192f] p-8 rounded-2xl w-full max-w-md border border-gray-800 shadow-xl">
        <h2 className="text-2xl font-bold text-white text-center mb-2">Parolni tiklash</h2>
        <p className="text-gray-400 text-center mb-6 text-sm">Emailingizni kiriting, biz sizga havola yuboramiz.</p>

        {message && <div className="bg-green-900/50 border border-green-500 text-green-200 p-3 rounded-lg mb-4 text-sm text-center">{message}</div>}
        {error && <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleReset} className="space-y-4">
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
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Yuborilmoqda...' : 'Havola yuborish'}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6 text-sm">
          <Link href="/login" className="text-blue-400 hover:underline">← Tizimga qaytish</Link>
        </p>
      </div>
    </div>
  );
          }
