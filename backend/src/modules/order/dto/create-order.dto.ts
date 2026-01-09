import { IsArray, IsEnum, IsString } from "class-validator";
import { provinces, OrderItem } from "../schemas/order.schema";
import type { PaymentMethod } from "../../payment/schemas/payment.schema";

export class CreateOrderDto {
    @IsString()
    productManagerEmail: string;

    @IsString()
    customerEmail: string;

    @IsString()
    name: string;

    @IsString()
    phone: string;

    @IsString()
    address: string;

    @IsEnum(provinces)
    province: string;

    @IsArray()
    items: OrderItem[];

    @IsString()
    method: PaymentMethod;
}