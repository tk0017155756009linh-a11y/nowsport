import { Controller, Get, Post, Body, Request, UseGuards, Param, Patch } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UpdateOrderStatusDto } from './dto/update-order.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard) // <-- PHẢI CÓ DÒNG NÀY ĐỂ GIẢI MÃ TOKEN VÀO req.user
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.USER, UserRole.ADMIN)
  create(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(req.user.userId, createOrderDto);
  }

  @Get('me')
  @Roles(UserRole.USER)
  findMyOrders(@Request() req) {
    return this.ordersService.findMyOrders(req.user.userId);
  }
  @Get() // GET /orders
  @Roles(UserRole.ADMIN) // CHỈ ADMIN mới được phép vào đây
  findAll() {
    return this.ordersService.findAll();
  }

  @Patch(':id/status') // PATCH /orders/:id/status
  @Roles(UserRole.ADMIN)
  updateStatus(
  @Param('id') id: string, 
  @Body() updateOrderStatusDto: UpdateOrderStatusDto
) {
  return this.ordersService.updateStatus(id, updateOrderStatusDto);
}
}