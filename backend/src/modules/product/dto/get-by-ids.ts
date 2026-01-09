import { IsArray, IsBoolean, IsEnum, IsNumber, IsString, Min } from "class-validator";

export class GetByIdsDto {
    @IsArray()
    ids: string[];
}