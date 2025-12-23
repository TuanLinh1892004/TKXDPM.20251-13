import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class SetBlockDto {
    @IsString()
    email: string;

    @IsBoolean()
    block: boolean;
}