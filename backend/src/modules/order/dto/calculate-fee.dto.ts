import { IsArray, IsString } from "class-validator";
import { OrderItem } from "../schemas/order.schema";

export class CalculateFeeDto {
    @IsArray()
    items: OrderItem[];

    @IsString()
    province: string;
}