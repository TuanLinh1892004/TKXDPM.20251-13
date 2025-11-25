import { IsEnum, IsString } from "class-validator";
import { categories } from '../schemas/category.schema';

export class CreateCategoryDto {
    @IsString()
    @IsEnum(categories)
    category: string;
}