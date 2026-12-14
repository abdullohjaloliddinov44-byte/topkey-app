'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <div className="min-h-screen bg-[#031028] text-white flex flex-col font-sans relative">
      {/* Yuqori menyu */}
      <header className="flex justify-between items-center p-6">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📍</span>
          <span className="text-2xl font-bold tracking-wider">TopKey</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/login" className="hover:text-blue-400 transition">Kirish</Link>
          <Link href="/register" className="bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-full transition text-white">
            Ro'yxatdan o'tish
          </Link>
        </div>
      </header>

      {/* Asosiy qism */}
      <main className="flex-1 flex flex-col justify-center px-6 md:px-20 mt-10 md:mt-0">
        <div className="max-w-2xl">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            Yo'qolgan <br />
            buyumni emas, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-400">
              egasini topamiz.
            </span>
          </h1>
          
          <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-lg leading-relaxed">
            QR-kodli yorliq va NFC texnologiyasi yordamida topilgan buyumni egasiga qaytarishni osonlashtiruvchi tizim.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link 
              href="/register" 
              className="bg-blue-600 hover:bg-blue-500 text-center px-8 py-4 rounded-xl font-bold text-lg transition shadow-[0_0_20px_rgba(37,99,235,0.4)]"
            >
              Bepul boshlash
            </Link>
            <button 
              onClick={() => setShowHowItWorks(true)}
              className="border border-gray-700 hover:border-gray-500 text-center px-8 py-4 rounded-xl font-bold text-lg transition"
            >
              Qanday ishlaydi?
            </button>
          </div>
        </div>
      </main>

      {/* Pastki qism (Dekoratsiya) */}
      <div className="flex justify-center mt-12 pb-0 overflow-hidden">
        <div className="w-64 h-64 bg-[#0a192f] rounded-t-3xl border-t border-x border-gray-700 flex flex-col items-center pt-8 shadow-2xl">
          <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(239,68,68,0.6)]">
             <div className="w-2 h-8 bg-white rounded-full absolute mt-8"></div>
          </div>
          <span className="text-xl font-bold tracking-wider">TopKey</span>
        </div>
      </div>

      {/* "Qanday ishlaydi?" OYNASI (Modal) */}
      {showHowItWorks && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center p-4 z-50">
          <div className="bg-[#0a192f] w-full max-w-md rounded-3xl p-6 border border-gray-700 shadow-2xl relative">
            <button 
              onClick={() => setShowHowItWorks(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl font-bold"
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-center mb-6 text-blue-400">Qanday ishlaydi?</h2>

            <div className="space-y-4 text-gray-300">
              <div className="flex items-start gap-4">
                <div className="bg-blue-900/50 p-3 rounded-full mt-1">
                  <span className="text-xl">📝</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">1. Ro'yxatdan o'ting</h3>
                  <p className="text-sm">Tizimga kirib, o'zingizning qimmatli buyumlaringizni (kalit, sumka, telefon) ro'yxatga oling.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-900/50 p-3 rounded-full mt-1">
                  <span className="text-xl">🏷️</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">2. QR kodni yopishtiring</h3>
                  <p className="text-sm">Har bir buyum uchun avtomatik yaratilgan noyob QR kodni chop etib, buyumga yopishtiring.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-900/50 p-3 rounded-full mt-1">
                  <span className="text-xl">💬</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">3. Xabar qabul qiling</h3>
                  <p className="text-sm">Agar kimdir buyumni topsa, QR kodni skaner qiladi va sizga shaxsiy ma'lumotlaringizni ko'rsatmasdan xabar yuboradi.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-900/50 p-3 rounded-full mt-1">
                  <span className="text-xl">🤝</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">4. Buyumni qaytarib oling</h3>
                  <p className="text-sm">Siz kabinet orqali topuvchi bilan bog'lanib, buyumni xavfsiz qaytarib olasiz.</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setShowHowItWorks(false)}
              className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition"
            >
              Tushundim
            </button>
          </div>
        </div>
      )}

    </div>
  );
                }
