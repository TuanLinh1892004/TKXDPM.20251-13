import { IsNumber, IsString, Min } from "class-validator";

export type Currency = "VND" | "USD";

export class ConvertDto {
    @IsString()
    from: Currency;

    @IsString()
    to: Currency;

    @IsNumber()
    @Min(0)
    value: number;
}