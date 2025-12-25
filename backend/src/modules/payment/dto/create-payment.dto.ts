import { IsBoolean, IsEnum, IsNumber, IsString, Min } from "class-validator";
import type { PaymentMethod } from "../schemas/payment.schema";

export class CreatePaymentDto {
    @IsString()
    orderId: string;

    @IsString()
    method: PaymentMethod;

    @IsNumber()
    @Min(1)
    value: number;

    @IsString()
    description: string;
}

export class QRCreatePaymentDto {
    @IsNumber()
    id: number;

    @IsNumber()
    @Min(1)
    value: number;

    @IsString()
    description: string;
}

export class CardCreatePaymentDto {
    
}