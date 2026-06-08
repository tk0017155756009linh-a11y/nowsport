import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { type Product, type ProductVariant } from '../types';
import { useCartStore } from '../store/useCartStore';
import Toast from '../components/Toast';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  
  // Logic quan trọng: Lưu biến thể (Size/Giá) đang được người dùng chọn
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    axiosClient.get(`/products/${id}`).then((res) => {
      setProduct(res.data);
      // Mặc định chọn biến thể đầu tiên khi vừa vào trang
      if (res.data.variants && res.data.variants.length > 0) {
        setSelectedVariant(res.data.variants[0]);
      }
    });
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!selectedVariant) {
      setToast({ message: 'Vui lòng chọn size trước khi thêm vào giỏ hàng.', type: 'info' });
      return;
    }
    await addToCart(product, selectedVariant);
    setToast({ message: 'Đã thêm sản phẩm vào giỏ hàng thành công.', type: 'success' });
  };

  if (!product) return <div className="p-20 text-center font-bold">Đang tải sản phẩm...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* BÊN TRÁI: Hình ảnh (Chiếm 7 cột) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="border bg-[#f9f9f9] p-4 relative">
             {/* Tag Hàng mới về giống hình mẫu */}
            <span className="absolute top-4 left-0 bg-red-600 text-white text-[10px] font-bold px-3 py-1 uppercase">
              Hàng mới về
            </span>
            <img 
              src={product.thumbnail} 
              alt={product.name} 
              className="w-full h-auto object-contain transition-transform hover:scale-105 duration-500" 
            />
          </div>
        </div>

        {/* BÊN PHẢI: Thông tin (Chiếm 5 cột) */}
        <div className="lg:col-span-5 flex flex-col">
          {/* 1. Tên Sản Phẩm */}
          <h1 className="text-xl font-black uppercase leading-tight text-gray-900 mb-2">
            {product.name}
          </h1>
          
          {/* 2. Giá Tiền (Thay đổi theo selectedVariant) */}
          <div className="flex items-center gap-4 mb-4">
            <span className="text-2xl font-black text-red-600">
              {selectedVariant ? Number(selectedVariant.price).toLocaleString() : '0'}đ
            </span>
            <span className="text-gray-400 line-through text-sm italic">
              {selectedVariant ? (Number(selectedVariant.price) * 1.2).toLocaleString() : '0'}đ
            </span>
            <span className="text-red-600 text-xs font-bold border border-red-600 px-1">-20%</span>
          </div>

          <div className="text-[13px] text-gray-600 mb-6 space-y-1">
            <p>Nhãn Hiệu: <span className="font-bold text-black uppercase">{product.brand || 'NIKE'}</span></p>
            <p>Tình trạng: <span className="font-bold text-green-600 italic">Còn hàng</span></p>
          </div>

          <div className="bg-red-50 border-l-4 border-red-600 p-3 mb-8 text-red-700 text-[13px] font-bold uppercase italic">
            CAM KẾT SẢN PHẨM CHÍNH HÃNG 100%. BỒI HOÀN GẤP 10 LẦN NẾU KHÔNG PHẢI CHÍNH HÃNG
          </div>

          {/* 3. Chọn Size (Hiển thị từ mảng variants) */}
          <div className="mb-8">
            <h3 className="font-black uppercase text-xs mb-3 flex items-center gap-2">
              SIZE <span className="text-gray-400 font-normal normal-case italic">(Hướng dẫn chọn size)</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.variants?.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariant(variant)}
                  className={`min-w-[50px] h-10 border text-xs font-bold transition-all ${
                    selectedVariant?.id === variant.id 
                    ? 'border-red-600 bg-red-50 text-red-600' 
                    : 'border-gray-200 text-gray-700 hover:border-black'
                  }`}
                >
                  {variant.size}
                </button>
              ))}
            </div>
          </div>

          {/* Nút Hành Động */}
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleAddToCart}
              className="w-full bg-red-600 text-white py-4 font-black text-lg uppercase tracking-tighter hover:bg-black transition-colors"
            >
              Thêm vào giỏ hàng
            </button>
            <button className="w-full bg-blue-600 text-white py-4 font-black text-lg uppercase tracking-tighter hover:bg-blue-700 transition-colors">
              Mua trả góp Fundiin (0%)
            </button>
          </div>
        </div>
      </div>

      {/* Mô tả chi tiết bên dưới */}
      <div className="mt-16 border-t pt-10">
        <h2 className="text-lg font-black uppercase mb-4 border-b-2 border-black inline-block">Mô tả sản phẩm</h2>
        <div className="text-gray-600 text-[14px] leading-relaxed max-w-4xl">
          {product.description || "Dữ liệu đang được cập nhật..."}
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}