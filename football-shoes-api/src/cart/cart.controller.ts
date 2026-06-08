import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('add')
  @Roles(UserRole.USER)
  addToCart(@Request() req, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(req.user.userId, dto);
  }

  @Get()
  @Roles(UserRole.USER, UserRole.ADMIN) // Giả sử Admin có quyền xem giỏ hàng của khách (nếu cần hỗ trợ)
  getMyCart(@Request() req) {
    return this.cartService.getMyCart(req.user.userId);
  }

  @Delete('item/:id')
  removeItem(@Request() req, @Param('id') itemId: string) {
    return this.cartService.removeItem(req.user.userId, itemId);
  }
}