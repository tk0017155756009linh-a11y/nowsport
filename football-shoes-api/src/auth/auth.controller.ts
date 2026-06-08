import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { AuthGuard } from '@nestjs/passport';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}
  @Public() // 👈 Thêm cái này vào
  @Post('register')
  register(@Body() body: any) {
    return this.usersService.create(body);
  }
@Public() // 👈 Thêm cái này vào
  @Post('login')
  login(@Body() body: any) {
    return this.authService.login(body);
  }

  // API test để xem Token có hoạt động không
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}