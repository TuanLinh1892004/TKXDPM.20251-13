import { IsBoolean, IsEnum, IsNumber, IsString, Min } from "class-validator";
import { ProductStatus } from '../schemas/product.schema';

export class SetStatusDto {
    @IsEnum(Object.values(ProductStatus))
    status: string;
}