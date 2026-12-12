'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Chat uchun holatlar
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

  // Buyumni o'chirish funksiyasi
  const deleteItem = async (itemId) => {
    if (!confirm("Rostdan ham bu buyumni o'chirmoqchimisiz?")) return;
    
    const { error } = await supabase.from('items').delete().eq('id', itemId);
    if (!error) {
      setItems(items.filter(item => item.id !== itemId));
      if (selectedItem?.id === itemId) setSelectedItem(null);
    } else {
      alert("O'chirishda xatolik: " + error.message);
    }
  };

  // Xabarlar oynasini ochish
  const openChat = async (item) => {
    setSelectedItem(item);
    setMessages([]); 
    
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('item_id', item.id)
      .order('created_at', { ascending: true });
      
    if (!error && data) setMessages(data);
  };

  // Javob yozish (Xabar yuborish)
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedItem) return;

    setSending(true);
    
    // Bazaga xabarni yozish
    const { error } = await supabase
      .from('messages')
      .insert([{ item_id: selectedItem.id, content: newMessage }]);

    if (error) {
      alert("Xatolik yuz berdi: " + error.message);
    } else {
      setNewMessage('');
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

  if (loading) return <div className="min-h-screen bg-[#031028] text-white flex justify-center items-center">Yuklanmoqda...</div>;

  return (
    <div className="min-h-screen bg-[#031028] text-white p-4 pb-20">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-6">Mening buyumlarim</h1>
        
        {/* Sizning chiroyli dizayningizdagi kartochkalar */}
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.id} className="bg-[#0a192f] rounded-3xl p-6 border border-gray-800 flex flex-col items-center relative shadow-xl">
              
              {/* O'chirish tugmasi (Trash icon) */}
              <button 
                onClick={() => deleteItem(item.id)}
                className="absolute top-4 right-4 bg-red-900/30 text-red-500 p-2 rounded-xl hover:bg-red-900/50 transition"
              >
                🗑️
              </button>

              <h2 className="text-2xl font-bold mb-4">{item.name}</h2>
              
              {/* QR Kod qismi (Oq fon ichida) */}
              <div className="bg-white p-3 rounded-2xl mb-6 shadow-md">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${window.location.origin}/item/${item.id}`} 
                  alt="QR Code" 
                  className="w-40 h-40" 
                />
              </div>

              {/* Xabarlar va Sahifa tugmalari */}
              <div className="flex w-full gap-3">
                <button 
                  onClick={() => openChat(item)}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-semibold transition text-sm"
                >
                  Xabarlar
                </button>
                <button 
                  onClick={() => window.open(`/item/${item.id}`, '_blank')}
                  className="flex-1 bg-gray-600 hover:bg-gray-500 py-3 rounded-xl font-semibold transition text-sm"
                >
                  Sahifa
                </button>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <p className="text-center text-gray-400 mt-10">Sizda hali buyumlar yo'q.</p>
          )}
        </div>

        {/* CHAT OYNASI (Pastdan chiqadigan qism) */}
        {selectedItem && (
          <div className="bg-[#0a192f] rounded-3xl border border-gray-700 p-5 mt-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-3">
              <h3 className="text-xl font-bold">Chat</h3>
              <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-white font-medium">
                Yopish ✕
              </button>
            </div>

            {/* Xabarlar chiqadigan joy */}
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center text-sm mt-4">Hali xabarlar yo'q</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="bg-[#1a2b4c] p-3 rounded-2xl w-fit max-w-[85%] break-words text-sm text-gray-200">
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
                className="flex-1 bg-[#031028] border border-gray-700 rounded-xl p-3 text-white outline-none focus:border-blue-500 text-sm"
              />
              <button
                type="submit"
                disabled={sending}
                className="bg-blue-600 px-6 py-2 rounded-xl font-bold disabled:opacity-50 text-sm"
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
