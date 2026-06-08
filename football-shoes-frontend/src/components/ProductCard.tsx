import { Link } from 'react-router-dom';
import { type Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // 1. Logic tính giá thấp nhất từ mảng variants trả về từ Backend
  const getMinPrice = () => {
    if (!product.variants || product.variants.length === 0) return null;
    
    // Ép kiểu về Number vì Decimal từ Prisma đôi khi bị biến thành String trong JSON
    const prices = product.variants.map((v) => Number(v.price));
    return Math.min(...prices);
  };

  const minPrice = getMinPrice();

  return (
    <div className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full relative">
      
      {/* Khối Ảnh Sản Phẩm */}
      <Link to={`/product/${product.id}`} className="relative block overflow-hidden aspect-square bg-gray-50">
        <img
          src={product.thumbnail || 'https://via.placeholder.com/400'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Nhãn HOT hoặc New */}
        <div className="absolute top-3 left-3">
          <span className="bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-full uppercase shadow-lg">
            Hot Item
          </span>
        </div>
      </Link>

      {/* Khối Thông Tin */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Thương hiệu */}
        <p className="text-[10px] text-blue-600 font-black uppercase tracking-tighter mb-1">
          {product.brand || 'Football Shop'}
        </p>

        {/* Tên Sản Phẩm */}
        <Link to={`/product/${product.id}`}>
          <h3 className="font-bold text-gray-800 text-base line-clamp-2 hover:text-blue-600 transition-colors h-12 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* PHẦN GIÁ TIỀN: Hiển thị cực kỳ nổi bật */}
        <div className="mt-auto pt-4 border-t border-gray-50">
          {minPrice ? (
            <div className="flex flex-col">
              <span className="text-gray-400 text-[10px] font-medium uppercase">Giá chỉ từ</span>
              <div className="flex items-baseline gap-1">
                <span className="text-red-600 font-black text-2xl">
                  {minPrice.toLocaleString('vi-VN')}
                </span>
                <span className="text-red-600 font-bold text-sm">₫</span>
              </div>
            </div>
          ) : (
            <span className="text-gray-400 font-medium text-sm italic">Liên hệ báo giá</span>
          )}
        </div>

        {/* Nút Hành Động */}
        <div className="mt-4 flex gap-2">
          <Link
            to={`/product/${product.id}`}
            className="flex-1 bg-gray-900 text-white text-center py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all duration-300 active:scale-95 shadow-md"
          >
            MUA NGAY
          </Link>
          
          {/* Nút xem nhanh (Icon) */}
          <button className="px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}