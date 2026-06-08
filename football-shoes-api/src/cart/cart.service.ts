import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async addToCart(userId: string, dto: AddToCartDto) {
    const { variantId, quantity } = dto;

    // 1. Kiểm tra xem biến thể (Size giày) có tồn tại không
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
    });
    if (!variant) throw new NotFoundException('Biến thể sản phẩm không tồn tại');
    if (variant.stock < quantity) throw new BadRequestException('Số lượng trong kho không đủ');

    // 2. Tìm hoặc tạo Giỏ hàng cho User này
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
      });
    }

    // 3. Kiểm tra xem sản phẩm này đã có trong giỏ hàng chưa
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variantId,
        },
      },
    });

    if (existingItem) {
      // Nếu đã có, cập nhật cộng dồn số lượng
      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    }

    // 4. Nếu chưa có, tạo mới CartItem
    return this.prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId: variantId,
        quantity: quantity,
      },
    });
  }

  async getMyCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  select: { name: true, thumbnail: true, brand: true }
                }
              }
            }
          }
        }
      }
    });

    if (!cart) return { items: [] };
    return cart;
  }

  async removeItem(userId: string, itemId: string) {
    // Kiểm tra xem item có thuộc giỏ hàng của user này không (Bảo mật)
    const cartItem = await this.prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: { userId }
      }
    });

    if (!cartItem) throw new NotFoundException('Không tìm thấy sản phẩm trong giỏ hàng');

    return this.prisma.cartItem.delete({
      where: { id: itemId }
    });
  }
}