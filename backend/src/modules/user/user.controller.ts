import { Body, Controller, Param, Post, Get, UseGuards, Req, Patch, Delete, Query } from "@nestjs/common";
import { UserService } from "./user.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService
    ) {}

    @Get('/roles')
    getRoles() {
        return this.userService.getRoles();
    }

    @Get('/reset-password-expires-time')
    getResetPasswordExpiresTime() {
        return this.userService.getResetPasswordExpiresTime();
    }

    @Get('/email/:email')
    getUserByEmail(@Param('email') email: string) {
        return this.userService.getUserByEmail(email);
    }

    @UseGuards(JwtAuthGuard)
    @Get('/access-token')
    getUserByAccessToken(@Req() req: any) {
        return this.userService.getUserByAccessToken(req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/create-user')
    createUser(@Req() req: any, @Body() body: any) {
        return this.userService.createUser(req.user, body);
    }

    @Post('/create-first-user')
    createFirstUser(@Body() body: any) {
        return this.userService.createFirstUser(body);
    }

    @Get('/users')
    getUsers(@Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.userService.getUsers(skip, limit);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/update-user')
    updateUser(@Req() req: any, @Body() body: any) {
        return this.userService.updateUser(req.user, body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('/delete-user')
    deleteUser(@Req() req: any, @Body() body: any) {
        return this.userService.deleteUser(req.user, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/change-password')
    changePassword(@Req() req: any, @Body() body: any) {
        return this.userService.changePassword(req.user, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/set-block')
    setBlock(@Req() req: any, @Body() body: any) {
        return this.userService.setBlock(req.user, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/set-role')
    setRole(@Req() req: any, @Body() body: any) {
        return this.userService.setRole(req.user, body);
    }

    @Post('/request-reset-password/:email')
    requestResetPassword(@Param('email') email: string) {
        return this.userService.requestResetPassword(email);
    }

    @Get('/reset-password')
    resetPassword(@Query('token') token?: string) {
        return this.userService.resetPassword(token);
    }
}