import { IsUUID, IsInt, Min } from 'class-validator';

export class AddToCartDto {
  @IsUUID()
  variantId: string; // Khách chọn Size nào (Biến thể nào)

  @IsInt()
  @Min(1)
  quantity: number; // Mua bao nhiêu đôi
}