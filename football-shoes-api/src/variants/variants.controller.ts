import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { VariantsService } from './variants.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { Public } from 'src/auth/decorators/public.decorator';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('variants')
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Roles(UserRole.ADMIN) // CHỈ Admin mới được tạo Size/Giá/SKU
  @Post()
  create(@Body() createVariantDto: CreateVariantDto) {
    return this.variantsService.create(createVariantDto);
  }

  @Public() // Khách vãng lai xem thoải mái để chọn size khi mua hàng
  @Get()
  findAll(@Query('productId') productId?: string) {
    return this.variantsService.findAll(productId);
  }

  @Public() // Khách xem chi tiết 1 size cụ thể
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.variantsService.findOne(id);
  }

  @Roles(UserRole.ADMIN) // CHỈ Admin mới được sửa giá hoặc tồn kho
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateVariantDto: UpdateVariantDto) {
    return this.variantsService.update(id, updateVariantDto);
  }

  @Roles(UserRole.ADMIN) // CHỈ Admin mới được xóa size
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.variantsService.remove(id);
  }
}