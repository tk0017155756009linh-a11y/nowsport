import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    return await this.prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: { items: { include: { variant: true } } },
      });

      if (!cart || cart.items.length === 0) {
        throw new BadRequestException('Giỏ hàng của bạn đang trống');
      }

      let total = 0;
      for (const item of cart.items) {
        if (item.variant.stock < item.quantity) {
          throw new BadRequestException(
            `San pham size ${item.variant.size} khong du hang (Con: ${item.variant.stock})`,
          );
        }
        total += item.variant.price.toNumber() * item.quantity;
      }

      const order = await tx.order.create({
        data: {
          userId,
          totalAmount: total,
          receiverName: dto.receiverName,
          phone: dto.phone,
          shippingAddress: dto.shippingAddress,
          note: dto.note,
          status: 'PENDING',
          items: {
            create: cart.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.variant.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: true,
                },
              },
            },
          },
        },
      });

      for (const item of cart.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return order;
    });
  }

  async findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { variant: { include: { product: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Lấy toàn bộ đơn hàng (Chỉ dành cho Admin)
async findAll() {
  return this.prisma.order.findMany({
    include: {
      user: {
        select: { fullName: true, email: true } // Xem thông tin người mua
      },
      items: true
    },
    orderBy: { createdAt: 'desc' }
  });
}

async updateStatus(id: string, dto: UpdateOrderStatusDto) {
  const order = await this.prisma.order.findUnique({
    where: { id },
  });

  if (!order) {
    throw new NotFoundException('Không tìm thấy đơn hàng này');
  }

  return this.prisma.order.update({
    where: { id },
    data: { status: dto.status },
  });
}
}