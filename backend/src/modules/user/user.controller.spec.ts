import { CreateUserDto } from '@/modules/user/dto/create-user.dto';
import { UserController } from '@/modules/user/user.controller';
import { UserService } from '@/modules/user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ModuleMocker, MockMetadata } from 'jest-mock';

const moduleMocker = new ModuleMocker(global);
describe('UserController', () => {
  let userController: UserController;
  let userService: jest.Mocked<UserService>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
    })
      .useMocker((token) => {
        const result = [];
        if (token === UserService) {
          return {
            getUsers: jest.fn().mockResolvedValue(result),
            createFirstUser: jest.fn(),
          };
        }

        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(token) as MockMetadata<any, any>;
          const Mock = moduleMocker.generateFromMetadata(mockMetadata) as ObjectConstructor;
          return new Mock();
        }
      })
      .compile();

    userService = moduleRef.get(UserService);
    userController = moduleRef.get(UserController);
  });

  describe('getUsers', () => {
    it('should return an array of User', async () => {
      const result = [];
      jest.spyOn(userService, 'getUsers').mockResolvedValue(result);

      expect(await userController.getUsers()).toBe(result);
    });
  });

  describe('createUser', () => {
    it('should create a user', async () => {
      const dto: CreateUserDto = {
        email: 'xuanvietdev@gmail.com',
        password: '123456',
        name: 'xuanviet',
        roleBitmask: 1,
      };

      const createdUser = {
        id: 'dsnajfnjsanfd5s4a54',
        email: dto.email,
        name: dto.name,
        roleBitmask: dto.roleBitmask,
        password: 'hashedpassword',
      };

      userService.createFirstUser = jest.fn().mockResolvedValue(createdUser);

      const result = await userController.createFirstUser(dto);

      expect(userService.createFirstUser).toHaveBeenCalledWith(dto);
      expect(result).toEqual(createdUser);
    });
  });
});
