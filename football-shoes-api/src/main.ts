import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Cấu hình CORS: Cho phép các ứng dụng khác (như Frontend ở cổng 3000) gọi API
  app.enableCors();

  // 2. Cấu hình Validation: Để tự động kiểm tra dữ liệu đầu vào (DTO)
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // 3. Thiết lập tiền tố API (tùy chọn, ví dụ: http://localhost:3001/api/products)
  // Nếu bạn dùng dòng dưới thì mọi link ở Frontend phải thêm /api vào trước
  // app.setGlobalPrefix('api');

  const port = 3001;
  await app.listen(port);
  
  console.log(`🚀 Server đang chạy tại: http://localhost:${port}`);
}

bootstrap();