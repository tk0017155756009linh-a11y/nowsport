import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import Header from './components/Header';
import Cart from './pages/Cart';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Checkout from './pages/Checkout';
import AboutNowSport from './pages/AboutNowSport';
import { useAuthStore } from './store/useAuthStore';
import { useProductStore } from './store/useProductStore';
import { useCartStore } from './store/useCartStore';

function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { loadUser } = useAuthStore();
  const { fetchCategories, fetchProducts } = useProductStore();
  const { loadCart } = useCartStore();

  useEffect(() => {
    loadUser();
    fetchCategories();
    fetchProducts();
  }, [loadUser, fetchCategories, fetchProducts]);

  // Đồng bộ lại giỏ khi đăng nhập / đăng xuất trong phiên
  useEffect(() => {
    void loadCart();
  }, [isAuthenticated, loadCart]);

  return (
    <BrowserRouter>
      {/* Header mới với giao diện Đen - Vàng Gold giống NowSport */}
      <Header />

      {/* Nền xám nhạt #f4f4f4 giúp các khối sản phẩm trắng nổi bật hơn */}
      <div className="min-h-screen bg-[#f4f4f4]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/about" element={<AboutNowSport />} />
        </Routes>
      </div>

      {/* Footer tông màu tối cực sang trọng */}
      <footer className="bg-[#1a1a1a] text-white border-t border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="text-2xl font-black text-yellow-500 italic mb-4">
              NOW<span className="text-white">SPORT</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Hệ thống cửa hàng giày bóng đá chính hãng uy tín hàng đầu Việt Nam.
              Chuyên cung cấp các dòng sản phẩm Nike, Adidas, Puma, Mizuno...
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-bold uppercase text-sm mb-2 text-yellow-500">Chính sách</h4>
            <a href="#" className="text-gray-400 text-sm hover:text-white transition">Chính sách bảo hành</a>
            <a href="#" className="text-gray-400 text-sm hover:text-white transition">Chính sách đổi trả</a>
            <a href="#" className="text-gray-400 text-sm hover:text-white transition">Vận chuyển & Thanh toán</a>
          </div>

          <div className="text-center md:text-right">
            <h4 className="font-bold uppercase text-sm mb-2 text-yellow-500">Kết nối với chúng tôi</h4>
            <div className="flex justify-center md:justify-end gap-4 mt-4">
              <span className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer">f</span>
              <span className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center cursor-pointer">yt</span>
              <span className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center cursor-pointer">ig</span>
            </div>
          </div>
        </div>

        <div className="text-center text-gray-600 text-[10px] mt-10 pt-8 border-t border-gray-800 uppercase tracking-widest">
          © 2026 Football Shoes Shop - Bản quyền thuộc về Football Shoes Shop
        </div>
      </footer>
    </BrowserRouter>
  );
}

export default App;