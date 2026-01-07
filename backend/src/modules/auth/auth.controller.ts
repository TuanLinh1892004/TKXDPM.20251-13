import { AuthService } from '@/modules/auth/auth.service';
import { Controller, Post, Body } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('/login')
  login(@Body() body: any) {
    return this.auth.login(body);
  }
}
