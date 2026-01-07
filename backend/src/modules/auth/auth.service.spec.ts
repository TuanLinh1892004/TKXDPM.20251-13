import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { UserService } from '@/modules/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { encode } from '@/helpers/encode';
import { AuthService } from '@/modules/auth/auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserService = {
    getUserByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully and return accessToken', async () => {
      const dto = {
        email: 'test@mail.com',
        password: '123456',
      };

      const user = {
        email: dto.email,
        encodedPassword: encode(dto.password),
      };

      mockUserService.getUserByEmail.mockResolvedValue(user);
      mockJwtService.sign.mockReturnValue('mock-access-token');

      const result = await service.login(dto);

      expect(mockUserService.getUserByEmail).toHaveBeenCalledWith(dto.email);
      expect(mockJwtService.sign).toHaveBeenCalledWith({ email: dto.email });

      expect(result).toEqual({
        accessToken: 'mock-access-token',
      });
    });

    it('should throw error if password is wrong', async () => {
      const dto = {
        email: 'test@mail.com',
        password: 'wrong-password',
      };

      mockUserService.getUserByEmail.mockResolvedValue({
        email: dto.email,
        encodedPassword: encode('correct-password'),
      });

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw error if user not found', async () => {
      const dto = {
        email: 'notfound@mail.com',
        password: '123456',
      };

      mockUserService.getUserByEmail.mockRejectedValue(
        new BadRequestException('User email not found'),
      );

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });
  });
});
