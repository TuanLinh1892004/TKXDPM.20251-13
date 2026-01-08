import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { ConfigService } from "@nestjs/config";
import { MailService } from "@/modules/mail/mail.service";
import { RESET_PASSWORD_EXPIRES_TIME, role, Role, User } from "@/modules/user/schemas/user.schema";
import { Model } from "mongoose";
import { JwtPayload } from "@/modules/auth/strategies/jwt.strategy";
import { CreateUserDto } from "@/modules/user/dto/create-user.dto";
import { encode } from "@/helpers/encode";
import { UpdateUserDto } from "@/modules/user/dto/update-user.dto";
import { ChangePasswordDto } from "@/modules/user/dto/change-password.dto";
import { SetBlockDto } from "@/modules/user/dto/set-block.dto";
import { SetRoleDto } from "@/modules/user/dto/set-role.dto";
import { generateToken } from "@/helpers/generate-token";

const MAX_LIMIT_USERS: number = 10000000;

@Injectable()
export class UserService {
    constructor(
        private readonly config: ConfigService,
        @InjectModel(User.name) private userModel: Model<User>,
        private readonly mailService: MailService
    ) { }

    getRoles(): string[] {
        return Object.keys(Role).filter(key => isNaN(Number(key)));
    }

    getResetPasswordExpiresTime(): number {
        return RESET_PASSWORD_EXPIRES_TIME;
    }

    async getUserByEmail(email: string): Promise<User> {
        const user = await this.userModel.findOne({ email: email }).exec();
        if (!user) throw new BadRequestException("User email not found");
        return user;
    }

    async getUserByAccessToken(reqUser: JwtPayload): Promise<User> {
        const user = await this.userModel.findOne({ email: reqUser.email }).exec();
        if (!user) throw new BadRequestException("User email not found");
        return user;
    }

    async getAdministratorByEmail(email: string): Promise<User> {
        const user = await this.userModel.findOne({ email: email }).exec();
        if (!user) throw new BadRequestException("User email not found");
        if (!role.administrator(user.roleBitmask)) throw new BadRequestException("User not admin");
        return user;
    }

    async getProductManagerByEmail(email: string): Promise<User> {
        const user = await this.userModel.findOne({ email: email }).exec();
        if (!user) throw new BadRequestException("User email not found");
        if (!role.productManager(user.roleBitmask)) throw new BadRequestException("User not product manager");
        if (user.blocked) throw new BadRequestException("User blocked");
        return user;
    }

    async createUser(reqUser: JwtPayload, createUserDto: CreateUserDto): Promise<User> {
        const admin = await this.getAdministratorByEmail(reqUser.email);

        const user = await this.userModel.findOne({ email: createUserDto.email }).exec();
        if (user) throw new BadRequestException("User existed");

        const newPassword = encode(generateToken())
        const newUser = await (new this.userModel({
            email: createUserDto.email,
            encodedPassword: encode(newPassword),
            blocked: false,
            roleBitmask: 0,
            name: createUserDto.name
        })).save();

        await this.notify(newUser.email, "Account created", `Account ${newUser.email} created, password: ${newPassword}`);

        return newUser;
    }

    async createFirstUser(createUserDto: CreateUserDto): Promise<User> {
        const allUsers = await this.userModel.find().exec();
        if (allUsers.length != 0) throw new BadRequestException("Users list not empty");

        const newPassword = encode(generateToken())
        const newUser = await (new this.userModel({
            email: createUserDto.email,
            encodedPassword: encode(newPassword),
            blocked: false,
            roleBitmask: (2 ** (Object.keys(role).length) - 1),
            name: createUserDto.name
        })).save();

        await this.notify(newUser.email, "Account created", `Account ${newUser.email} created, password: ${newPassword}`);

        return newUser;
    }

    async getUsers(skip: any = 0, limit: any = MAX_LIMIT_USERS): Promise<User[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.userModel.find().sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async updateUser(reqUser: JwtPayload, updateUserDto: UpdateUserDto): Promise<User> {
        const caller = await this.userModel.findOne({ email: reqUser.email });
        if (!caller) throw new BadRequestException("No caller");
        if (caller.email != updateUserDto.email && !role.administrator(caller.roleBitmask)) throw new BadRequestException("Caller doesn't have permission");

        const user = (caller.email != updateUserDto.email) ? (await this.userModel.findOne({ email: updateUserDto.email })) : caller;
        if (!user) throw new BadRequestException("User not found");

        if (!role.administrator(caller.roleBitmask) && user.blocked) throw new BadRequestException("User blocked");

        user.name = updateUserDto.name;
        const [updatedUser] = await Promise.all([
            user.save(),
            this.notify(user.email, "Account updated", `User account updated to ${JSON.stringify(user)}`)
        ])

        return updatedUser;
    }

    async deleteUser(reqUser: JwtPayload, updateUserDto: UpdateUserDto): Promise<any> {
        const caller = await this.userModel.findOne({ email: reqUser.email });
        if (!caller) throw new BadRequestException("No caller");
        if (caller.email != updateUserDto.email && !role.administrator(caller.roleBitmask)) throw new BadRequestException("Caller doesn't have permission");

        const user = (caller.email != updateUserDto.email) ? (await this.userModel.findOne({ email: updateUserDto.email })) : caller;
        if (!user) throw new BadRequestException("User not found");

        if (!role.administrator(caller.roleBitmask) && user.blocked) throw new BadRequestException("User blocked");

        await Promise.all([
            this.userModel.deleteOne({ email: user.email }),
            this.notify(user.email, "Account deleted", `Account ${user.email} deleted`)
        ])

        return `User ${user.email} deleted`;
    }

    async changePassword(reqUser: JwtPayload, changePasswordDto: ChangePasswordDto): Promise<User> {
        const caller = await this.userModel.findOne({ email: reqUser.email });
        if (!caller) throw new BadRequestException("No caller");
        if (caller.email != changePasswordDto.email && !role.administrator(caller.roleBitmask)) throw new BadRequestException("Caller doesn't have permission");

        const user = (caller.email != changePasswordDto.email) ? (await this.userModel.findOne({ email: changePasswordDto.email })) : caller;
        if (!user) throw new BadRequestException("User not found");

        if (!role.administrator(caller.roleBitmask) && user.blocked) throw new BadRequestException("User blocked");

        if (!role.administrator(caller.roleBitmask) && user.encodedPassword != encode(changePasswordDto.oldPassword)) throw new BadRequestException("Wrong user old password");
        user.encodedPassword = encode(changePasswordDto.newPassword);

        const [updatedUser] = await Promise.all([
            user.save(),
            this.notify(user.email, "Account password changed", `Account ${user.email} password changed to: ${changePasswordDto.newPassword}`)
        ])

        return updatedUser;
    }

    async setBlock(reqUser: JwtPayload, setBlockDto: SetBlockDto): Promise<User> {
        const admin = await this.getAdministratorByEmail(reqUser.email);
        const user = await this.getUserByEmail(setBlockDto.email);

        user.blocked = setBlockDto.block;

        const [updatedUser] = await Promise.all([
            user.save(),
            this.notify(user.email, `Account ${setBlockDto.block ? "blocked" : "unblocked"}`, `Account ${user.email} ${setBlockDto.block ? "blocked" : "unblocked"}`)
        ])

        return updatedUser;
    }

    async setRole(reqUser: JwtPayload, setRoleDto: SetRoleDto): Promise<User> {
        const admin = await this.getAdministratorByEmail(reqUser.email);
        const user = await this.getUserByEmail(setRoleDto.email);

        user.roleBitmask = setRoleDto.roleBitmask;

        const [updatedUser] = await Promise.all([
            user.save(),
            this.notify(user.email, `Account role updated`, `Account ${user.email} role: ${JSON.stringify(this.parseRole(user.roleBitmask))}`)
        ])

        return updatedUser;
    }

    async requestResetPassword(email: string): Promise<string> {
        const user = await this.getUserByEmail(email);

        const token: string = generateToken()
        user.resetPassword = {
            token: token,
            expires: new Date(Date.now() + RESET_PASSWORD_EXPIRES_TIME * 1000)
        };

        await Promise.all([
            user.save(),
            this.notify(user.email, "Reset password", `
                \nClick here to reset your password: ${this.config.get<string>("APP_URL")}/user/reset-password?token=${token}
                \nThis link is only available for ${RESET_PASSWORD_EXPIRES_TIME / 60} minutes
                \nAfter clicking, check your mail again to get the new password
            `)
        ]);

        return `Link reset sent to ${user.email}`;
    }

    async resetPassword(token?: string): Promise<string> {
        if (!token) throw new BadRequestException("No reset password token");
        const user = await this.userModel.findOne({ 'resetPassword.token': token });
        if (!user || !user.resetPassword || !user.resetPassword.expires) throw new BadRequestException("Reset password token not found");
        if (user.resetPassword.expires < new Date()) throw new BadRequestException('Token expired');

        const newPassword = encode(generateToken());

        user.encodedPassword = encode(newPassword);
        user.resetPassword = undefined;

        await Promise.all([
            user.save(),
            this.notify(user.email, "New password", `Your new password: ${newPassword} \nUse this password to login, after that, you can reset your password`)
        ]);

        return `Check your mail again to get the new password`;
    }

    private parseRole(bitmask: number): Record<keyof typeof role, boolean> {
        const result = {} as Record<keyof typeof role, boolean>;
        for (const key of Object.keys(role) as (keyof typeof role)[]) {
            result[key] = role[key](bitmask);
        }
        return result;
    }

    private async notify(email: string, subject: string, content: string) {
        try {
            await this.mailService.notifyUser({ email, subject, content });
        } catch (e) {
            console.error('Mail failed:', e.message);
        }
    }
}