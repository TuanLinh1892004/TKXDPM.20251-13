import { IsBoolean, IsEnum, IsNumber, IsString, Min } from "class-validator";
import type { ProductStatus } from '../schemas/product.schema';

export class SetStatusDto {
    @IsString()
    status: ProductStatus;
}