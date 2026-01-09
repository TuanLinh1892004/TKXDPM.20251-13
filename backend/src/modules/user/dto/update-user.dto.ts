import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class UpdateUserDto {
    @IsString()
    email: string;

    @IsString()
    name: string;
}