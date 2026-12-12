'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#031028] text-white flex flex-col font-sans">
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
            <button className="border border-gray-700 hover:border-gray-500 text-center px-8 py-4 rounded-xl font-bold text-lg transition">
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
    </div>
  );
        }
