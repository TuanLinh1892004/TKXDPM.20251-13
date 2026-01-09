import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class CreateUserDto {
    @IsString()
    email: string;

    @IsString()
    name: string;
}