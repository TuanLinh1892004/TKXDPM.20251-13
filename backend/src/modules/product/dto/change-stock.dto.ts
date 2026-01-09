import { IsBoolean, IsNumber, IsString, Min } from "class-validator";

export class ManagerStockDto {
    @IsNumber()
    quantity: number;
}

export class StockDto {
    @IsNumber()
    @Min(1)
    quantity: number;
}