import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class NotifyDto {
    @IsString()
    email: string;

    @IsString()
    subject: string;

    @IsString()
    content: string;
}