import { IsArray, IsEnum, IsNumber, IsString, Min, ValidateNested } from "class-validator";
import { provinces } from "../schemas/order.schema";
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
    @IsString()
    productId: string;

    @IsNumber()
    @Min(1)
    quantity: number;
}

export class CreateOrderDto {
    @IsString()
    customerName: string;

    @IsString()
    phoneNumber: string;

    @IsString()
    shippingAddress: string;

    @IsEnum(provinces)
    province: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items: CreateOrderItemDto[];
}