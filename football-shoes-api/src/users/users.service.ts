import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Tạo User (Dùng cho Register hoặc Admin tạo User)
  async create(data: any) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) throw new ConflictException('Email đã tồn tại!');

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        fullName: data.fullName,
        role: data.role || 'USER',
      },
    });
  }

  // Lấy toàn bộ danh sách User (Chỉ Admin mới nên dùng)
  async findAll() {
    return this.prisma.user.findMany({
      select: { // Không trả về password vì lý do bảo mật
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      }
    });
  }

  // Tìm theo Email (Dùng cho login)
  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  // Tìm theo ID (Dùng cho Profile)
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ 
      where: { id },
      include: { addresses: true } // Lấy kèm địa chỉ nếu có
    });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');
    const { password, ...result } = user;
    return result;
  }

  // Xóa User
  async remove(id: string) {
    await this.findOne(id); // Kiểm tra tồn tại
    return this.prisma.user.delete({ where: { id } });
  }
}