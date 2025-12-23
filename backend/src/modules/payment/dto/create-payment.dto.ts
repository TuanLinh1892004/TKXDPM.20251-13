import { IsBoolean, IsEnum, IsNumber, IsString, Min } from "class-validator";

export class CreatePaymentDto {
    @IsString()
    orderId: string;

    @IsNumber()
    @Min(1)
    value: number;
}