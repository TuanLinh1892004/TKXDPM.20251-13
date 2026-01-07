import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { AuthController } from '@/modules/auth/auth.controller';
import { AuthService } from '@/modules/auth/auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get(AuthController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should call authService.login and return token', async () => {
      const body = {
        email: 'test@mail.com',
        password: '123456',
      };

      mockAuthService.login.mockResolvedValue({
        accessToken: 'mock-token',
      });

      const result = await controller.login(body);

      expect(mockAuthService.login).toHaveBeenCalledWith(body);
      expect(result).toEqual({
        accessToken: 'mock-token',
      });
    });

    it('should throw error if authService throws', async () => {
      const body = {
        email: 'test@mail.com',
        password: 'wrong',
      };

      mockAuthService.login.mockRejectedValue(
        new BadRequestException('Unauthorized'),
      );

      await expect(controller.login(body)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
