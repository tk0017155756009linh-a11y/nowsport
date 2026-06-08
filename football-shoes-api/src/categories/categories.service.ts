import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // Hàm tạo mới Category
  async create(dto: CreateCategoryDto) {
    try {
      return await this.prisma.category.create({
        data: {
          name: dto.name,
          slug: dto.slug,
        },
      });
    } catch (error) {
      // Bắt lỗi nếu trùng Name hoặc Slug (P2002)
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Tên hoặc Slug của danh mục đã tồn tại.');
      }
      throw error;
    }
  }

  // Hàm lấy tất cả danh mục (Có đếm số lượng sản phẩm bên trong)
  async findAll() {
    return await this.prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Hàm tìm 1 danh mục theo ID
  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        products: true, // Lấy luôn danh sách sản phẩm thuộc loại này
      },
    });

    if (!category) {
      throw new NotFoundException(`Không tìm thấy danh mục với ID: ${id}`);
    }

    return category;
  }

  // Hàm cập nhật danh mục
  async update(id: string, dto: Partial<CreateCategoryDto>) {
    await this.findOne(id); // Kiểm tra tồn tại trước khi update

    try {
      return await this.prisma.category.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Slug đã tồn tại trên một danh mục khác.');
      }
      throw error;
    }
  }

  // Hàm xóa danh mục
  async remove(id: string) {
    await this.findOne(id); // Kiểm tra tồn tại trước khi xóa

    try {
      await this.prisma.category.delete({
        where: { id },
      });
      return { message: `Đã xóa thành công danh mục ID: ${id}` };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('Không thể xóa danh mục này vì đang có sản phẩm thuộc về nó.');
      }
      throw error;
    }
  }
}