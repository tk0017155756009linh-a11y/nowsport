import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

// Import CSS Swiper
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// QUAN TRỌNG: Phải có chữ "export default" ở đây
export default function HomeSlider() {
  const banners = [
    {
      id: 1,
      image: "https://theme.hstatic.net/1000061481/1001035882/14/slideshow_1.jpg?v=2124", 
    },
    {
      id: 2,
      image: "https://theme.hstatic.net/1000061481/1001035882/14/slideshow_2.jpg?v=2124",
    }
  ];

  return (
    <div className="w-full bg-black">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 5000 }}
        loop={true}
        className="max-h-[600px]"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div className="relative aspect-[21/9] md:aspect-[25/9]">
              <img 
                src={banner.image} 
                alt="Banner"
                className="w-full h-full object-cover"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      
      {/* Thanh vàng dưới banner giống hệt hình 1 */}
      <div className="bg-[#facc15] text-black text-[11px] font-black uppercase py-2 text-center tracking-tighter">
        Đặc biệt: Miễn phí thêu tên & số lên giày - Bảo hành keo trọn đời
      </div>
    </div>
  );
}