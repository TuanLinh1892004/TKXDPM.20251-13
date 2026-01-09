import { IsArray, IsString } from "class-validator";
import { OrderItem } from "../schemas/order.schema";

export class CheckQuantityDto {
    @IsArray()
    items: OrderItem[];
}