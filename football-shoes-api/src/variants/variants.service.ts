import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class VariantsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateVariantDto) {
    try {
      return await this.prisma.productVariant.create({
        data: {
          productId: dto.productId,
          size: dto.size,
          price: dto.price,
          stock: dto.stock,
          sku: dto.sku,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Mã SKU hoặc Size cho sản phẩm này đã tồn tại.');
      }
      throw error;
    }
  }

  // Cập nhật số lượng tồn kho (Dùng cho Cart/Order)
  // quantity có thể âm (bán hàng) hoặc dương (nhập hàng/hủy đơn)
  async adjustStock(id: string, quantity: number) {
    const variant = await this.findOne(id);
    
    const newStock = variant.stock + quantity;
    if (newStock < 0) {
      throw new BadRequestException(`Sản phẩm size ${variant.size} không đủ hàng (Hiện còn: ${variant.stock})`);
    }

    return await this.prisma.productVariant.update({
      where: { id },
      data: { stock: newStock },
    });
  }

  async findAll(productId?: string) {
    return await this.prisma.productVariant.findMany({
      where: productId ? { productId } : {},
      include: {
        product: {
          select: { name: true, brand: true },
        },
      },
      orderBy: { size: 'asc' },
    });
  }

  async findOne(id: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id },
      include: { product: true },
    });
    if (!variant) {
      throw new NotFoundException(`Không tìm thấy phiên bản với ID: ${id}`);
    }
    return variant;
  }

  async update(id: string, dto: UpdateVariantDto) {
    await this.findOne(id);
    try {
      return await this.prisma.productVariant.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Mã SKU hoặc Size cập nhật bị trùng lặp.');
      }
      throw error;
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    return await this.prisma.productVariant.delete({
      where: { id },
    });
  }
}