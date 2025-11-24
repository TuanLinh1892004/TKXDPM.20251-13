import { IsArray, IsDate, IsEnum, IsNumber, IsString, Min } from "class-validator";

export class CreateProductDto {
    @IsString()
    name: string;

    @IsString()
    category: string;

    @IsNumber()
    @Min(1)
    weight: number;

    @IsNumber()
    @Min(1)
    originPrice: number;

    @IsNumber()
    @Min(1)
    currentPrice: number;
}

export class CreateBookDto extends CreateProductDto {
    @IsArray()
    @IsString({ each: true })
    authors: string[];

    @IsEnum(['paperback', 'hardcover'])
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
    @IsEnum(['Blu-ray', 'HD-DVD'])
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