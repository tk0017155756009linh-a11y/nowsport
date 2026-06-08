import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateVariantDto {
  @IsString({ message: 'ProductId phải là chuỗi UUID' })
  @IsNotEmpty({ message: 'ProductId không được để trống' })
  productId: string;

  @IsNumber({}, { message: 'Size phải là số' })
  @IsNotEmpty({ message: 'Size không được để trống' })
  @Min(30)
  size: number;

  @IsNumber({}, { message: 'Giá phải là số' })
  @IsNotEmpty({ message: 'Giá không được để trống' })
  @Min(0)
  price: number;

  @IsNumber({}, { message: 'Số lượng tồn kho phải là số' })
  @IsNotEmpty({ message: 'Số lượng không được để trống' })
  @Min(0)
  stock: number;

  @IsString({ message: 'SKU phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'SKU không được để trống' })
  sku: string;
}