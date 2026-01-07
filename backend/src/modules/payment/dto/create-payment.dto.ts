import { IsBoolean, IsEnum, IsNumber, isString, IsString, Min } from "class-validator";
import type { PaymentMethod } from "@/modules/payment/schemas/payment.schema";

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

export class QRGetStatus {
    @IsNumber()
    id: number;
}

export class CardCreatePaymentDto {
    @IsString()
    id: string;

    @IsNumber()
    value: number;

    @IsString()
    description: string;
}

export class CardGetStatus {
    @IsString()
    url: string;
}

export class CardCapturePayment {
    @IsString()
    url: string;

    @IsString()
    id: string;
}