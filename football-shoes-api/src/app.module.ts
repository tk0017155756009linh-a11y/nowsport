import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { VariantsModule } from './variants/variants.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { CartModule } from './cart/cart.module';
import { ConfigModule } from '@nestjs/config';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [ConfigModule.forRoot({
      isGlobal: true, // Phải có dòng này để dùng được ở mọi nơi
    }),
    PrismaModule, ProductsModule, CategoriesModule, VariantsModule, UsersModule, AuthModule,CartModule,CloudinaryModule,OrdersModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // Tự động yêu cầu Token cho toàn bộ API
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard, // Tự động kiểm tra quyền cho toàn bộ API
    },


  ],
})
export class AppModule {}
