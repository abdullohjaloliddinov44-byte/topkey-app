<div className="flex gap-3 w-full">
  <button 
    onClick={() => openChat(item)}
    className="flex-1 bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-semibold transition"
  >
    Xabarlar
  </button>
  <button 
    onClick={() => window.open(`/item/${item.id}`, '_blank')}
    className="flex-1 bg-gray-700 hover:bg-gray-600 py-3 rounded-xl font-semibold transition"
  >
    Sahifa
  </button>
</div>
