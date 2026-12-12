'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Chat (Xabarlar) uchun holatlar
  const [selectedItem, setSelectedItem] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        fetchItems(session.user.id);
      }
    };
    checkUser();
  }, [router]);

  const fetchItems = async (userId) => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (!error && data) setItems(data);
    setLoading(false);
  };

  // Xabarlar oynasini ochish va xabarlarni yuklash
  const openChat = async (item) => {
    setSelectedItem(item);
    setMessages([]); // Eskisini tozalash
    
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('item_id', item.id)
      .order('created_at', { ascending: true });
      
    if (!error && data) setMessages(data);
  };

  // Xabarni yuborish (Javob yozish) funksiyasi
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return alert("Xabar bo'sh!");
    if (!selectedItem) return alert("Buyum tanlanmagan!");

    setSending(true);

    // Bazaga yuborish
    const { error } = await supabase
      .from('messages')
      .insert([
        { 
          item_id: selectedItem.id, 
          content: newMessage 
        }
      ]);

    if (error) {
      // Agar xato bo'lsa ko'rsatamiz
      alert("Xatolik yuz berdi: " + error.message);
      console.log(error);
    } else {
      // Muvaffaqiyatli bo'lsa, inputni tozalaymiz va xabarlarni yangilaymiz
      setNewMessage('');
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('item_id', selectedItem.id)
        .order('created_at', { ascending: true });
        
      if (data) setMessages(data);
    }
    setSending(false);
  };

  if (loading) return <div className="min-h-screen bg-[#031028] text-white flex justify-center items-center">Yuklanmoqda...</div>;

  return (
    <div className="min-h-screen bg-[#031028] text-white p-4 pb-20">
      <div className="max-w-md mx-auto space-y-4">
        
        {/* Buyumlar ro'yxati */}
        {items.map((item) => (
          <div key={item.id} className="bg-[#0a192f] rounded-xl p-6 border border-gray-800 flex flex-col items-center">
            <div className="w-full flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{item.name}</h2>
              <button className="bg-red-900/30 text-red-500 p-2 rounded-lg">🗑️</button>
            </div>
            
            {/* QR kod joyi (Sizning kodingizdagidek) */}
            <div className="bg-white p-2 rounded-lg mb-6">
               <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${item.id}`} alt="QR" className="w-32 h-32" />
            </div>

            <div className="flex w-full gap-2">
              <button 
                onClick={() => openChat(item)}
                className="flex-1 bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-semibold transition"
              >
                Xabarlar
              </button>
              <button className="flex-1 bg-gray-700 py-3 rounded-lg font-semibold">
                Sahifa
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="text-center text-gray-400 mt-10">Sizda hali buyumlar yo'q.</p>
        )}

        {/* CHAT OYNASI (Faqat "Xabarlar" bosilganda chiqadi) */}
        {selectedItem && (
          <div className="bg-[#0a192f] rounded-xl border border-gray-800 p-4 mt-6">
            <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
              <h3 className="text-xl font-bold">Chat ({selectedItem.name})</h3>
              <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-white">
                Yopish ✕
              </button>
            </div>

            {/* Xabarlar chiqadigan joy */}
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center">Hali xabarlar yo'q</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="bg-gray-800 p-3 rounded-lg w-fit max-w-[85%] break-words">
                    <p>{msg.content}</p>
                  </div>
                ))
              )}
            </div>

            {/* Xabar yozish qismi */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Xabar yozing..."
                className="flex-1 bg-[#031028] border border-gray-700 rounded-lg p-3 text-white outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={sending}
                className="bg-blue-600 px-6 py-2 rounded-lg font-bold disabled:opacity-50"
              >
                {sending ? '...' : 'Yuborish'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
                    }
