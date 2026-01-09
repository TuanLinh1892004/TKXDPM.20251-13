import { encode } from '@/helpers/encode';
import { LoginDto } from '@/modules/auth/dto/login.dto';
import { UserService } from '@/modules/user/user.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
    ) { }

    // login using email and password
    async login(loginDto: LoginDto) {
        const user = await this.userService.getUserByEmail(loginDto.email);
        if (encode(loginDto.password) != user.encodedPassword) throw new BadRequestException("Unauthorized");

        return {
            accessToken: this.jwtService.sign({ email: user.email }),
        };
    }
}
