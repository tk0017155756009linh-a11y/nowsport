import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
@Global() // Thêm dòng này
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // QUAN TRỌNG: Phải export thì Service khác mới thấy
})
export class PrismaModule {}
