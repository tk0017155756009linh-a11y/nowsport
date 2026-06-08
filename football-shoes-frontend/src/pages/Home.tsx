import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import HomeSlider from '../components/HomeSlider'; 
import { useProductStore } from '../store/useProductStore';

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const isNhanTaoProduct = (product: { name: string; category?: { name?: string; slug?: string } }) => {
  const source = normalizeText(
    `${product.name} ${product.category?.name ?? ''} ${product.category?.slug ?? ''}`
  );
  return source.includes('nhan tao') || source.includes('turf') || source.includes('tf') || source.includes('co nhan tao');
};

const isTuNhienProduct = (product: { name: string; category?: { name?: string; slug?: string } }) => {
  const source = normalizeText(
    `${product.name} ${product.category?.name ?? ''} ${product.category?.slug ?? ''}`
  );
  return source.includes('tu nhien') || source.includes('co that') || source.includes('natural') || source.includes('fg');
};

export default function Home() {
  const { products, fetchProducts, isLoading } = useProductStore();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'nhan-tao' | 'tu-nhien'>('nhan-tao');
  const query = searchParams.get('q')?.trim().toLowerCase() || '';
  const brandFilter = searchParams.get('brand')?.trim().toLowerCase() || '';
  const categoryFilter = searchParams.get('category')?.trim().toLowerCase() || '';
  const surfaceFilter = searchParams.get('surface')?.trim().toLowerCase() || '';
  const hasExternalFilter = Boolean(query || brandFilter || categoryFilter || surfaceFilter);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => products.filter(product => {
    if (query) {
      const text = `${product.name} ${product.brand ?? ''} ${product.category?.name ?? ''}`.toLowerCase();
      if (!text.includes(query)) return false;
    }

    if (brandFilter && product.brand?.toLowerCase() !== brandFilter) {
      return false;
    }

    if (categoryFilter && product.category?.slug?.toLowerCase() !== categoryFilter) {
      return false;
    }

    if (surfaceFilter === 'nhan-tao' && !isNhanTaoProduct(product)) {
      return false;
    }

    if (surfaceFilter === 'tu-nhien' && !isTuNhienProduct(product)) {
      return false;
    }

    if (hasExternalFilter) {
      return true;
    }

    if (activeTab === 'nhan-tao') {
      return isNhanTaoProduct(product);
    }
    return isTuNhienProduct(product);
  }), [products, activeTab, brandFilter, categoryFilter, hasExternalFilter, query, surfaceFilter]);

  const resultTitle = useMemo(() => {
    if (query) return `KẾT QUẢ TÌM KIẾM: "${query}"`;
    if (brandFilter) return `THƯƠNG HIỆU GIÀY: ${brandFilter.toUpperCase()}`;
    if (categoryFilter) return `LOẠI GIÀY: ${categoryFilter}`;
    if (surfaceFilter === 'nhan-tao') return 'GIÀY SÂN CỎ NHÂN TẠO';
    if (surfaceFilter === 'tu-nhien') return 'GIÀY SÂN CỎ TỰ NHIÊN';
    return activeTab === 'nhan-tao' ? 'GIÀY CỎ NHÂN TẠO' : 'GIÀY CỎ TỰ NHIÊN';
  }, [query, brandFilter, categoryFilter, activeTab, surfaceFilter]);

  return (
    <div className="bg-[#f4f4f4] min-h-screen pb-20 font-sans">
      <HomeSlider />

      <div className="max-w-7xl mx-auto px-4 py-10">
        {!hasExternalFilter && (
          <div className="flex flex-col md:flex-row items-center justify-center gap-12 mb-10 border-b-2 border-gray-200">
            <button 
              onClick={() => setActiveTab('nhan-tao')}
              className={`pb-2 font-black text-2xl uppercase italic tracking-tighter transition-all duration-300 ${
                activeTab === 'nhan-tao' 
                ? 'border-b-4 border-black text-black' 
                : 'text-gray-400 hover:text-black border-b-4 border-transparent'
              }`}
            >
              GIÀY CỎ NHÂN TẠO
            </button>

            <button 
              onClick={() => setActiveTab('tu-nhien')}
              className={`pb-2 font-black text-2xl uppercase italic tracking-tighter transition-all duration-300 ${
                activeTab === 'tu-nhien' 
                ? 'border-b-4 border-black text-black' 
                : 'text-gray-400 hover:text-black border-b-4 border-transparent'
              }`}
            >
              GIÀY CỎ TỰ NHIÊN
            </button>
          </div>
        )}

        <h2 className="text-center text-xl font-black uppercase italic mb-8">{resultTitle}</h2>

        {/* Bước 4: Hiển thị danh sách đã lọc */}
        {isLoading ? (
          <div className="text-center py-20 text-gray-500 italic">
            Đang tải sản phẩm...
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 transition-all">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500 italic">
            Hiện chưa có sản phẩm nào cho mục này.
          </div>
        )}

        {!hasExternalFilter && (
          <div className="mt-16 text-center">
            <button className="border-2 border-black px-12 py-3 font-black text-sm uppercase hover:bg-black hover:text-white transition-all">
              Xem tất cả sản phẩm {activeTab === 'nhan-tao' ? 'nhân tạo' : 'tự nhiên'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}