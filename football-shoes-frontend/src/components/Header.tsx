import { Link, useNavigate } from 'react-router-dom';
import { FormEvent, useMemo, useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

export default function Header() {
  const navigate = useNavigate();
  const totalItems = useCartStore((state) => state.totalItems());
  const { user, isAuthenticated, logout } = useAuthStore();
  const { products, categories } = useProductStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const brands = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .map((product) => product.brand?.trim())
            .filter((brand): brand is string => Boolean(brand))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const query = searchValue.trim();
    navigate(query ? `/?q=${encodeURIComponent(query)}` : '/');
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    window.location.reload();
  };

  return (
    <nav className="bg-[#1a1a1a] text-white shadow-xl sticky top-0 z-[1000]">
      {/* 1. Thanh trên cùng: Logo, Tìm kiếm và Hotline */}
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center gap-8">
        {/* Logo phong cách NowSport */}
        <Link to="/" className="text-3xl font-black text-yellow-500 italic tracking-tighter shrink-0">
          NOW<span className="text-white">SPORT</span>
        </Link>

        {/* Thanh tìm kiếm to, chuyên nghiệp */}
        <form onSubmit={handleSearch} className="flex-1 relative group max-w-2xl hidden md:block">
          <input
            type="text"
            placeholder="Bạn cần tìm gì..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full bg-white text-black py-2.5 px-4 pr-10 rounded-sm text-sm outline-none border-none shadow-inner"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-black transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </form>

        {/* Hotline & Giỏ hàng & Auth */}
        <div className="flex items-center gap-6 text-sm font-bold uppercase tracking-widest">
          <div className="hidden lg:flex flex-col items-end border-r border-gray-700 pr-6">
            <span className="text-[10px] text-gray-400 normal-case font-normal leading-none mb-1">Hotline đặt hàng</span>
            <span className="text-yellow-500">0387.133.124</span>
          </div>

          <Link to="/cart" className="relative p-2 hover:text-yellow-500 transition-colors">
            <div className="flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#1a1a1a] font-black">
                  {totalItems}
                </span>
              )}
            </div>
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 hover:text-yellow-500 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm">{user?.fullName}</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                  <Link
                    to="/cart"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setShowUserMenu(false)}
                  >
                    Giỏ hàng của tôi
                  </Link>
                  <Link
                    to="/checkout"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setShowUserMenu(false)}
                  >
                    Thanh toán
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="bg-yellow-500 text-black px-4 py-2 rounded-sm text-[11px] font-black hover:bg-white transition-colors">
              ĐĂNG NHẬP
            </Link>
          )}
        </div>
      </div>

      {/* 2. Thanh Menu Danh Mục (Nền trắng, chữ đen như image_2a541a.jpg) */}
      <div className="bg-white text-black border-b border-gray-200 overflow-visible">
        <div className="max-w-7xl mx-auto px-4 flex gap-8 items-center h-12 text-[11px] font-black uppercase tracking-wide relative">
          <Link to="/" className="hover:text-red-600 transition-colors whitespace-nowrap">
            Trang chủ
          </Link>
          <Link to="/about" className="hover:text-red-600 transition-colors whitespace-nowrap">
            Về NowSport
          </Link>

          <div className="relative group">
            <button
              type="button"
              className="hover:text-red-600 transition-colors whitespace-nowrap"
            >
              GIÀY BÓNG ĐÁ
            </button>

            <div className="absolute left-0 top-full mt-0 pt-2 hidden group-hover:block z-[1100]">
              <div className="bg-white border border-gray-200 shadow-lg min-w-56 rounded-sm overflow-hidden">
                <Link
                  to="/"
                  className="block px-4 py-2 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  Tất cả loại giày
                </Link>
                <Link
                  to="/?surface=nhan-tao"
                  className="block px-4 py-2 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  GIÀY SÂN CỎ NHÂN TẠO
                </Link>
                <Link
                  to="/?surface=tu-nhien"
                  className="block px-4 py-2 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  GIÀY SÂN CỎ TỰ NHIÊN
                </Link>

                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/?category=${encodeURIComponent(category.slug)}`}
                    className="block px-4 py-2 hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

<div className="relative group">
  <button
    type="button"
    className="hover:text-red-600 transition-colors whitespace-nowrap"
  >
    THƯƠNG HIỆU
  </button>

  <div className="absolute left-0 top-full mt-0 pt-2 hidden group-hover:block z-[1100]">
    <div className="bg-white border border-gray-200 shadow-lg min-w-56 max-h-80 overflow-auto rounded-sm">
      
      {brands.length === 0 ? (
        <span className="block px-4 py-2 text-gray-400 normal-case font-medium">
          Chưa có dữ liệu thương hiệu
        </span>
      ) : (
        brands.map((brand) => (
          <Link
            key={brand}
            to={`/?brand=${encodeURIComponent(brand)}`}
            className="block px-4 py-2 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            {brand}
          </Link>
        ))
      )}

    </div>
  </div>
</div>

          <Link to="/" className="bg-red-600 text-white px-3 py-1.5 rounded-sm ml-auto animate-pulse">
            Xả kho
          </Link>
        </div>
      </div>
    </nav>
  );
}