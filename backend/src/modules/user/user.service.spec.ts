import { role, User } from '@/modules/user/schemas/user.schema';
import { UserService } from '@/modules/user/user.service';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { ModuleMocker, MockMetadata } from 'jest-mock';
import { MailService } from '@/modules/mail/mail.service';
import { create } from 'axios';

type MockModel = {
  find: jest.Mock;
  findOne: jest.Mock;
  create: jest.Mock;
} & jest.Mock;

const moduleMocker = new ModuleMocker(global);

const mockQuery = {
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  exec: jest.fn(),
};

const mockUserModel: MockModel = jest.fn() as any;
mockUserModel.find = jest.fn().mockReturnValue(mockQuery);
mockUserModel.findOne = jest.fn();
mockUserModel.create = jest.fn();

describe('UsersService', () => {
  let service: UserService;
  let userModel: any;

  beforeEach(async () => {
    const mailServiceMock = {
      notifyUser: jest.fn().mockResolvedValue(undefined),
    };
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: MailService,
          useValue: mailServiceMock,
        },
      ],
    })
      .useMocker((token) => {
        if (token === getModelToken(User.name)) {
          return mockUserModel;
        }

        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(token) as MockMetadata<any, any>;
          return moduleMocker.generateFromMetadata(mockMetadata);
        }
      })
      .compile();

    service = moduleRef.get<UserService>(UserService);
    userModel = moduleRef.get<Model<User>>(getModelToken(User.name));
  });

  describe('getUsers', () => {
    it('should return users list', async () => {
      const users = [{ name: 'A' }, { name: 'B' }];

      mockQuery.exec.mockResolvedValue(users);

      const result = await service.getUsers(0, 10);
      expect(userModel.find).toHaveBeenCalledTimes(1);
      expect(mockQuery.skip).toHaveBeenCalledWith(0);
      expect(mockQuery.limit).toHaveBeenCalledWith(10);
      expect(mockQuery.exec).toHaveBeenCalledTimes(1);
      expect(result).toEqual(users);
    });
  });

  describe('updateUser', () => {
    it('should update a user', async () => {
      const reqUser = {
        email: 'xuanviet@gmail.com',
      };

      const updateUserDto = {
        name: 'new name',
        email: 'new email',
      };

      const caller = {
        email: 'xuanviet@gmail.com',
        name: 'user are about to be update',
        roleBitmask: 1,
      };

      const user = {
        email: 'user@gmail.com',
        name: 'Old Name',
        blocked: false,
        save: jest.fn(),
      };

      const savedUser = {
        ...user,
        name: 'new name',
      };

      user.save.mockResolvedValue(savedUser);

      userModel.findOne = jest.fn().mockResolvedValueOnce(caller).mockResolvedValueOnce(user);

      const result = await service.updateUser(reqUser, updateUserDto);
      expect(user.name).toBe('new name');
      expect(user.save).toHaveBeenCalledTimes(1);
      expect(result).toEqual(savedUser);
    });
  });

  describe('getUserByEmail', () => {
    const mockFindOne = (result: any) => ({
      exec: jest.fn().mockResolvedValue(result),
    });

    it('should return a user by email', async () => {
      const user = {
        email: 'xuanvietdev@gmail.com',
        name: 'xuan viet',
      };

      const requestedEmail = 'xuanvietdev@gmail.com';

      userModel.findOne = jest.fn().mockReturnValue(mockFindOne(user));

      const result = await service.getUserByEmail(requestedEmail);

      expect(userModel.findOne).toHaveBeenCalledTimes(1);
      expect(userModel.findOne).toHaveBeenCalledWith({ email: requestedEmail });
      expect(result).toEqual(user);
    });

    it('should throw BadRequestException if user not found', async () => {
      userModel.findOne = jest.fn().mockReturnValue(mockFindOne(null));
      await expect(service.getUserByEmail('missing@gmail.com')).rejects.toThrow(
        'User email not found',
      );
      expect(userModel.findOne).toHaveBeenCalledWith({
        email: 'missing@gmail.com',
      });
    });
  });

  describe('deleteUser', () => {
    it('should throw badrequestexception if user does not have permission', async () => {
      const reqUser = {
        email: 'caller@gmail.com',
        roleBitmask: 0,
      };

      const blockedUser = {
        email: 'xuanvietdev@gmail.com',
        blocked: true,
      };

      const deleteUserDto = {
        email: 'xuanvietdev@gmail.com',
      };

      userModel.findOne = jest
        .fn()
        .mockResolvedValueOnce(reqUser)
        .mockResolvedValueOnce(blockedUser);
      userModel.deleteOne = jest.fn();

      await expect(service.deleteUser(reqUser, deleteUserDto as any)).rejects.toThrow(
        "Caller doesn't have permission",
      );
      expect(userModel.deleteOne).not.toHaveBeenCalled();
    });

    it('should delete a user', async () => {
      const reqUser = {
        email: 'caller@gmail.com',
        roleBitmask: 1,
      };

      const blockedUser = {
        email: 'xuanviet@gmail.com',
        blocked: false,
      };

      const deleteUserDto = {
        email: 'xuanviet@gmail.com',
      };

      userModel.findOne = jest
        .fn()
        .mockResolvedValueOnce(reqUser)
        .mockResolvedValueOnce(blockedUser);

      const result = await service.deleteUser(reqUser, deleteUserDto as any);
      expect(userModel.findOne).toHaveBeenCalledTimes(2);
      expect(userModel.findOne).toHaveBeenCalledWith({ email: deleteUserDto.email });
      expect(userModel.deleteOne).toHaveBeenCalledTimes(1);
      expect(userModel.deleteOne).toHaveBeenCalledWith({ email: deleteUserDto.email });
      expect(result).toEqual(`User ${deleteUserDto.email} deleted`);
    });
  });

  describe('changeUserPassword', () => {
    it('should change user password', async () => {
      const reqUser = {
        email: 'xuanviet@gmail.com',
        roleBitmask: 1,
      };

      const changeUserPasswordDto = {
        email: 'newpassword@gmail.com',
        oldPassword: '123',
        newPassword: '456',
      };

      const user = {
        email: 'newpassword@gmail.com',
        block: false,
        save: jest.fn(),
      };

      const updatedUser = { ...user, password: changeUserPasswordDto.newPassword };

      user.save = jest.fn().mockResolvedValue(updatedUser);
      userModel.findOne = jest.fn().mockResolvedValueOnce(reqUser).mockResolvedValueOnce(user);

      const result = await service.changePassword(reqUser, changeUserPasswordDto);
      expect(userModel.findOne).toHaveBeenCalledTimes(2);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const reqUser = {
        email: 'xuanviet@gmail.com',
      };

      const createUserDto = {
        email: 'newuser@gmail.com',
        password: '123456',
        roleBitmask: 1,
        name: 'new user',
      };

      const user = {
        ...createUserDto,
      };

      const createdUser = {
        ...user,
        _id: 'someid',
      };

      userModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      userModel.mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(user),
      }));

      jest.spyOn(service, 'getAdministratorByEmail').mockResolvedValue(reqUser as any);

      // user.save = jest.fn().mockResolvedValue(createdUser);

      const result = await service.createUser(reqUser, createUserDto);
      expect(userModel.findOne).toHaveBeenCalledTimes(3);
      expect(result).toEqual(user);
    });
  });
});
