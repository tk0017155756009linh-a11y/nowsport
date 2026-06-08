import { useCartStore } from '../store/useCartStore';
import { Link } from 'react-router-dom';

export default function Cart() {
  const { items, removeFromCart, totalPrice, updateQuantity } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <div className="text-6xl mb-6">🛒</div>
        <h2 className="text-2xl font-black uppercase italic">Giỏ hàng đang trống</h2>
        <Link to="/" className="mt-6 inline-block bg-black text-white px-8 py-3 font-bold uppercase text-sm hover:bg-red-600 transition">
          Quay lại mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black uppercase italic border-l-8 border-red-600 pl-4 mb-10">
        Giỏ hàng của bạn
      </h1>
      
      <div className="bg-white shadow-sm border">
        {items.map((item) => (
          <div key={item.variantId} className="flex flex-col md:flex-row items-center gap-6 p-6 border-b last:border-0">
            <img src={item.image} className="w-24 h-24 object-contain bg-gray-50 border" alt={item.name} />
            <div className="flex-grow text-center md:text-left">
              <h3 className="font-black uppercase text-sm text-gray-800">{item.name}</h3>
              <p className="text-xs text-gray-400 mt-1 uppercase">Size: <span className="text-black font-bold">{item.size}</span> | SL: <span className="text-black font-bold">{item.quantity}</span></p>
              <div className="mt-3 inline-flex items-center border border-gray-200">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                  className="px-3 py-1 text-sm hover:bg-gray-100"
                >
                  -
                </button>
                <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                  className="px-3 py-1 text-sm hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-red-600 text-lg">{item.price.toLocaleString()}đ</p>
              <button 
                onClick={() => removeFromCart(item.variantId)}
                className="text-[10px] font-bold uppercase text-gray-300 hover:text-red-600 transition underline mt-2"
              >
                Xóa khỏi giỏ
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-end gap-4">
        <div className="flex gap-10 items-center">
          <span className="font-bold text-gray-500 uppercase text-sm">Tổng cộng thanh toán:</span>
          <span className="text-4xl font-black text-red-600">{totalPrice().toLocaleString()}đ</span>
        </div>
        <Link
          to="/checkout"
          className="w-full md:w-80 bg-black text-white py-5 text-center font-black text-xl hover:bg-red-600 transition shadow-xl uppercase italic tracking-tighter"
        >
          Tiến hành thanh toán
        </Link>
      </div>
    </div>
  );
}