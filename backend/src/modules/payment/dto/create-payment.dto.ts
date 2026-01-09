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
    @IsString()
    id: string;

    @IsNumber()
    @Min(1)
    value: number;

    @IsString()
    description: string;

    @IsString()
    nextUrl?: string;
}

export class QRGetStatus {
    @IsString()
    id: string;
}

export class CardCreatePaymentDto {
    @IsString()
    id: string;

    @IsNumber()
    @Min(1)
    value: number;

    @IsString()
    description: string;

    @IsString()
    nextUrl?: string;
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