import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class CreateUserDto {
    @IsString()
    email: string;

    @IsString()
    password: string;

    @IsNumber()
    @Min(0)
    roleBitmask: number;

    @IsString()
    name: string;
}