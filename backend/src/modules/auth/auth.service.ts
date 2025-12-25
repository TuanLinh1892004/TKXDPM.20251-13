import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { encode } from '../../helpers/encode';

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
            access_token: this.jwtService.sign({ email: user.email }),
        };
    }
}
