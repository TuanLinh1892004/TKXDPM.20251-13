import { IsArray, IsDate, IsEnum, IsNumber, IsString, Min } from "class-validator";
import { discTypes } from "../schemas/dvd.schema";
import { coverTypes } from "../schemas/book.schema";

export class CreateProductDto {
    @IsString()
    title: string;

    @IsNumber()
    @Min(1)
    weight: number;

    @IsNumber()
    originPrice: number;

    @IsNumber()
    currentPrice: number;
}

export class CreateBookDto extends CreateProductDto {
    @IsArray()
    @IsString({ each: true })
    authors: string[];

    @IsEnum(coverTypes)
    coverType: string;

    @IsString()
    publisher: string;

    @IsDate()
    publicationDate: Date;
}

export class CreateNewspaperDto extends CreateProductDto {
    @IsString()
    editorInChef: string;

    @IsString()
    publisher: string;

    @IsDate()
    publicationDate: Date;
}

export class CreateCDDto extends CreateProductDto {
    @IsArray()
    @IsString({ each: true })
    artists: string[];

    @IsArray()
    @IsString({ each: true })
    recordLabels: string[];

    @IsString()
    tracksListTitle: string;

    @IsNumber()
    tracksListLength: number;

    @IsString()
    genre: string;
}

export class CreateDVDDto extends CreateProductDto {
    @IsEnum(discTypes)
    discType: string;

    @IsString()
    director: string;

    @IsNumber()
    runtime: number;

    @IsString()
    studio: string;

    @IsString()
    language: string;

    @IsArray()
    @IsString({ each: true })
    subtitles: string[]
}