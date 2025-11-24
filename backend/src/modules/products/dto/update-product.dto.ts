import { IsMongoId } from "class-validator";
import { CreateBookDto, CreateCDDto, CreateDVDDto, CreateNewspaperDto } from "./create-product.dto";
import { PartialType, OmitType } from '@nestjs/mapped-types';

export class UpdateBookDto extends PartialType(OmitType(CreateBookDto, ['name', 'category', 'originPrice'] as const)) {
    @IsMongoId()
    _id: string;
}

export class UpdateNewspaperDto extends PartialType(OmitType(CreateNewspaperDto, ['name', 'category', 'originPrice'] as const)) {
    @IsMongoId()
    _id: string;
}

export class UpdateCDDto extends PartialType(OmitType(CreateCDDto, ['name', 'category', 'originPrice'] as const)) {
    @IsMongoId()
    _id: string;
}

export class UpdateDVDDto extends PartialType(OmitType(CreateDVDDto, ['name', 'category', 'originPrice'] as const)) {
    @IsMongoId()
    _id: string;
}