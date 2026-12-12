'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Xabarlar va javob yozish uchun holatlar
  const [selectedItem, setSelectedItem] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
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

  // Xabarlarni ko'rish funksiyasi
  const openMessages = async (item) => {
    setSelectedItem(item);
    setMessages([]); // Eskisini tozalash
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('item_id', item.id)
      .order('created_at', { ascending: true });
      
    if (!error && data) setMessages(data);
  };

  // Javob yozish (Reply) funksiyasi
  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedItem) return;
    setSending(true);

    const { error } = await supabase
      .from('messages')
      .insert([
        { 
          item_id: selectedItem.id, 
          content: replyText 
        }
      ]);

    if (error) {
      alert("Xatolik: " + error.message);
    } else {
      setReplyText('');
      // Xabarlarni yangilash
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('item_id', selectedItem.id)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    }
    setSending(false);
  };

  if (loading) return <div className="min-h-screen bg-[#031028] text-white p-6 flex justify-center items-center">Yuklanmoqda...</div>;

  return (
    <div className="min-h-screen bg-[#031028] text-white p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Mening buyumlarim</h1>

        {items.length === 0 ? (
          <p className="text-gray-400">Sizda hali buyumlar yo'q.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div key={item.id} className="bg-[#0a192f] p-4 rounded-xl border border-gray-800 shadow-lg">
                <h2 className="text-xl font-bold mb-2">{item.name}</h2>
                <p className="text-gray-400 text-sm mb-4">ID: {item.id.slice(0, 8)}...</p>
                <button 
                  onClick={() => openMessages(item)}
                  className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-semibold transition"
                >
                  Xabarlarni ko'rish
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Xabarlar Oynasi (Modal) */}
        {selectedItem && (
          <div className="fixed inset-0 bg-black/80 flex justify-center items-center p-4 z-50">
            <div className="bg-[#0a192f] w-full max-w-md rounded-xl p-6 border border-gray-700 flex flex-col h-[80vh]">
              <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                <h2 className="text-lg font-bold">{selectedItem.name} xabarlari</h2>
                <button onClick={() => setSelectedItem(null)} className="text-red-400 font-bold text-xl">✕</button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
                {messages.length === 0 ? (
                  <p className="text-gray-500 text-center mt-10">Hali xabarlar yo'q</p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="bg-blue-600 p-3 rounded-lg w-fit ml-auto max-w-[85%] break-words">
                      <p>{msg.content}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Javob yozing..."
                  className="flex-1 p-3 rounded-lg bg-gray-800 text-white outline-none border border-gray-700 focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="bg-blue-600 px-4 py-2 rounded-lg font-bold disabled:opacity-50"
                >
                  {sending ? '...' : 'Yuborish'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
    }
