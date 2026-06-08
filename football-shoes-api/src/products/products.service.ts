import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany({
      include: {
        category: true,
        variants: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(createProductDto: CreateProductDto) {
    try {
      return await this.prisma.product.create({
        data: {
          name: createProductDto.name,
          slug: createProductDto.slug,
          description: createProductDto.description,
          brand: createProductDto.brand,
          thumbnail: createProductDto.thumbnail,
          categoryId: createProductDto.categoryId,
        },
        include: {
          category: true,
          variants: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Slug da ton tai. Vui long dung slug khac.');
        }

        if (error.code === 'P2003') {
          throw new NotFoundException('Category khong ton tai.');
        }
      }

      throw error;
    }
  }
// 1. Hàm tìm một sản phẩm (Dựa trên phong cách findAll)
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm với ID: ${id}`);
    }

    return product;
  }

  // 2. Hàm cập nhật sản phẩm (Dựa trên phong cách create - xử lý lỗi Slug)
  async update(id: string, updateProductDto: Partial<CreateProductDto>) {
    // Kiểm tra tồn tại trước
    await this.findOne(id);

    try {
      return await this.prisma.product.update({
        where: { id },
        data: updateProductDto,
        include: {
          category: true,
          variants: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Slug đã tồn tại. Vui lòng dùng slug khác.');
        }
        if (error.code === 'P2003') {
          throw new NotFoundException('Category không tồn tại.');
        }
      }
      throw error;
    }
  }

  // 3. Hàm xóa sản phẩm (Xử lý lỗi ràng buộc dữ liệu)
  async remove(id: string) {
    // Kiểm tra tồn tại trước
    await this.findOne(id);

    try {
      await this.prisma.product.delete({
        where: { id },
      });
      return { message: `Đã xóa thành công sản phẩm có ID: ${id}` };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Lỗi P2003: Foreign key constraint (Ví dụ: đang có variants liên kết)
        if (error.code === 'P2003') {
          throw new ConflictException('Không thể xóa vì sản phẩm này đã có biến thể (variants).');
        }
      }
      throw error;
    }
  }

  async updateImage(id: string, imageUrl: string) {
  return this.prisma.product.update({
    where: { id },
    data: { thumbnail: imageUrl }, // thumbnail là trường trong Schema của bạn
  });
}


}
