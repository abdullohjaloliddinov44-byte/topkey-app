'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function ItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      if (!id) return;

      const { data } = await supabase
        .from('items')
        .select('*')
        .eq('id', id)
        .single();
      
      if (data) setItem(data);

      const { data: msgData } = await supabase
        .from('messages')
        .select('*')
        .eq('item_id', id)
        .order('created_at', { ascending: true });
        
      if (msgData) setMessages(msgData);

      setLoading(false);
    };

    fetchItem();

    // Real vaqtda yangi xabarlarni kuzatish (ixtiyoriy, lekin foydali)
    const subscription = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `item_id=eq.${id}` }, payload => {
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    // Skaner qiluvchi odam tizimga kirmagan, shuning uchun sender_id ni 'guest' deb yuboramiz (yoki bo'sh qoldiramiz)
    const { error } = await supabase
      .from('messages')
      .insert([{ 
        item_id: id, 
        content: message,
        sender_id: null // Mehmon ekanligini bildirish uchun
      }]);

    if (error) {
      alert("Xatolik: " + error.message);
    } else {
      setMessage('');
      setSent(true);
      // Xabarlarni yangilash
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('item_id', id)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    }
    setSending(false);
  };

  if (loading) return <div className="min-h-screen bg-[#031028] text-white flex justify-center items-center">Yuklanmoqda...</div>;
  if (!item) return <div className="min-h-screen bg-[#031028] text-white flex justify-center items-center">Buyum topilmadi</div>;

  return (
    <div className="min-h-screen bg-[#031028] text-white p-4">
      <div className="max-w-md mx-auto mt-10">
        
        <div className="bg-[#0a192f] rounded-3xl p-8 border border-gray-800 shadow-xl text-center">
          
          <div className="w-20 h-20 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">📍</span>
          </div>

          <h1 className="text-3xl font-bold mb-2 text-blue-400">TopKey</h1>
          <p className="text-gray-400 mb-8">Bu buyum TopKey bilan himoyalangan.</p>

          <div className="bg-[#031028] rounded-2xl p-4 border border-gray-700 mb-8">
            <p className="text-gray-500 text-sm mb-1">Buyum nomi:</p>
            <p className="text-xl font-bold">{item.name}</p>
          </div>

          {/* Xabarlar tarixi */}
          <div className="space-y-4 mb-8 max-h-60 overflow-y-auto pr-2 text-left">
            {messages.length === 0 ? (
              <p className="text-gray-500 text-center text-sm">Hali xabarlar yo'q</p>
            ) : (
              messages.map((msg) => {
                // Agar xabarni mehmon (skaner qiluvchi) yozgan bo'lsa, u o'ngda ko'k bo'ladi
                const isGuest = msg.sender_id === null; 
                
                return (
                  <div key={msg.id} className={`flex w-full ${isGuest ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-xl max-w-[85%] flex flex-col ${isGuest ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                      <p>{msg.content}</p>
                      <span className={`text-[10px] mt-1 ${isGuest ? 'text-blue-200 text-right' : 'text-gray-400 text-left'}`}>
                        {new Date(msg.created_at).toLocaleString('uz-UZ', {
                          year: 'numeric', month: '2-digit', day: '2-digit',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Xabar yuborish formasi */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Xabar yozing..."
              className="flex-1 bg-[#031028] border border-gray-700 rounded-xl p-3 text-white outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={sending}
              className="bg-blue-600 px-6 py-2 rounded-xl font-bold disabled:opacity-50"
            >
              {sending ? '...' : 'Yuborish'}
            </button>
          </form>

          {sent && (
            <div className="mt-6 bg-green-900/30 border border-green-700 text-green-400 p-4 rounded-xl text-sm">
              Xabaringiz egasiga yuborildi! Rahmat.
            </div>
          )}

          <p className="text-xs text-gray-500 mt-8">
            Sizning shaxsiy ma'lumotlaringiz (telefon raqamingiz) egasiga ko'rinmaydi.
          </p>

        </div>
      </div>
    </div>
  );
    }
