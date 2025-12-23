import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class AddStockDto {
    @IsNumber()
    quantity: number;
}

export class RemoveStockDto {
    @IsNumber()
    @Min(1)
    quantity: number;
}