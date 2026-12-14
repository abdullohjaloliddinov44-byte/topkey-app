'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [newItemName, setNewItemName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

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

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    setAdding(true);

    const { error } = await supabase
      .from('items')
      .insert([{ name: newItemName, user_id: user.id }]);

    if (!error) {
      setNewItemName('');
      fetchItems(user.id);
    } else {
      alert("Xatolik: " + error.message);
    }
    setAdding(false);
  };

  const deleteItem = async (itemId) => {
    if (!confirm("Rostdan ham bu buyumni o'chirmoqchimisiz? Unga tegishli xabarlar ham o'chadi.")) return;
    await supabase.from('messages').delete().eq('item_id', itemId);
    const { error } = await supabase.from('items').delete().eq('id', itemId);
    if (!error) {
      setItems(items.filter(item => item.id !== itemId));
      if (selectedItem?.id === itemId) setSelectedItem(null);
    } else {
      alert("O'chirishda xatolik: " + error.message);
    }
  };

  const deleteMessage = async (msgId) => {
    if (!confirm("Bu xabarni o'chirmoqchimisiz?")) return;
    const { error } = await supabase.from('messages').delete().eq('id', msgId);
    if (!error) {
      setMessages(messages.filter(msg => msg.id !== msgId));
    } else {
      alert("Xabarni o'chirishda xatolik: " + error.message);
    }
  };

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

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedItem) return;
    setSending(true);
    
    // Yuborayotganda sender_id ni ham qo'shamiz (kim yuborayotganini bilish uchun)
    const { error } = await supabase
      .from('messages')
      .insert([{ 
        item_id: selectedItem.id, 
        content: newMessage,
        sender_id: user.id 
      }]);

    if (error) {
      alert("Xatolik: " + error.message);
    } else {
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) return <div className="min-h-screen bg-[#031028] text-white flex justify-center items-center">Yuklanmoqda...</div>;

  return (
    <div className="min-h-screen bg-[#031028] text-white p-4 pb-20">
      <div className="max-w-md mx-auto">
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">📍 TopKey Kabineti</h1>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white transition">Chiqish</button>
        </div>

        <div className="flex justify-between items-end mb-6">
          <h2 className="text-3xl font-bold leading-tight">Mening<br/>buyumlarim</h2>
          
          <form onSubmit={handleAddItem} className="flex flex-col gap-2 w-1/2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Buyum nomi"
              className="bg-[#0a192f] border border-gray-700 rounded-lg p-2 text-sm text-white outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={adding}
              className="bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-bold text-sm transition disabled:opacity-50"
            >
              {adding ? '...' : '+ Qo\'shish'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-[#0a192f] rounded-2xl p-6 border border-gray-800 shadow-lg flex flex-col items-center relative">
              
              <button 
                onClick={() => deleteItem(item.id)}
                className="absolute top-4 right-4 bg-red-900/30 text-red-500 p-2 rounded-xl hover:bg-red-900/50 transition"
              >
                🗑️
              </button>

              <div className="text-center mb-4 mt-2">
                <h3 className="text-xl font-bold">{item.name}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Qo'shilgan: {new Date(item.created_at).toLocaleString('uz-UZ', {
                    year: 'numeric', month: '2-digit', day: '2-digit',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </p>
              </div>
              
              <div className="bg-white p-2 rounded-xl mb-6">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${window.location.origin}/item/${item.id}`} 
                  alt="QR Code" 
                  className="w-32 h-32" 
                />
              </div>

              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => openChat(item)}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-semibold transition text-sm"
                >
                  Xabarlar
                </button>
                <button 
                  onClick={() => window.open(`/item/${item.id}`, '_blank')}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 py-3 rounded-xl font-semibold transition text-sm border border-gray-700"
                >
                  Sahifa
                </button>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div className="bg-[#0a192f] rounded-2xl p-8 border border-dashed border-gray-700 flex flex-col items-center text-center mt-4">
              <span className="text-4xl mb-4">📦</span>
              <h3 className="text-xl font-bold mb-2">Hozircha buyumlar yo'q</h3>
              <p className="text-gray-400 text-sm mb-6">Birinchi buyumingizni qo'shing va unga QR kod biriktiring.</p>
            </div>
          )}
        </div>

        {selectedItem && (
          <div className="fixed inset-0 bg-black/80 flex justify-center items-end sm:items-center p-0 sm:p-4 z-50">
            <div className="bg-[#0a192f] w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-gray-700 flex flex-col h-[85vh] sm:h-[70vh]">
              <div className="flex justify-between items-center p-5 border-b border-gray-800">
                <h3 className="text-xl font-bold">{selectedItem.name} - Chat</h3>
                <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-white text-xl font-bold">
                  Yopish ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-gray-500 text-center mt-10">Hali xabarlar yo'q</p>
                ) : (
                  messages.map((msg) => {
                    // Agar xabar men (user) yuborgan bo'lsam
                    const isMe = msg.sender_id === user?.id;
                    
                    return (
                      <div key={msg.id} className={`flex items-start gap-2 w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                        
                        {!isMe && (
                          <button 
                            onClick={() => deleteMessage(msg.id)}
                            className="text-red-500 hover:text-red-400 text-sm mt-2"
                          >
                            🗑️
                          </button>
                        )}

                        <div className={`p-3 rounded-2xl max-w-[85%] break-words border flex flex-col ${isMe ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#112240] border-gray-700 text-gray-200'}`}>
                          <p>{msg.content}</p>
                          <span className={`text-[10px] mt-1 ${isMe ? 'text-blue-200 text-right' : 'text-gray-400 text-left'}`}>
                            {new Date(msg.created_at).toLocaleString('uz-UZ', {
                              year: 'numeric', month: '2-digit', day: '2-digit',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                        </div>

                        {isMe && (
                          <button 
                            onClick={() => deleteMessage(msg.id)}
                            className="text-red-500 hover:text-red-400 text-sm mt-2"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Javob yozing..."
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
            </div>
          </div>
        )}

      </div>
    </div>
  );
    }
