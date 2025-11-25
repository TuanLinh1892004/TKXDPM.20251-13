import { CreateBookDto, CreateCDDto, CreateDVDDto, CreateNewspaperDto } from "./create-product.dto";
import { PartialType, OmitType } from '@nestjs/mapped-types';

export class UpdateBookDto extends PartialType(OmitType(CreateBookDto, ['title', 'originPrice'] as const)) {}
export class UpdateNewspaperDto extends PartialType(OmitType(CreateNewspaperDto, ['title', 'originPrice'] as const)) {}
export class UpdateCDDto extends PartialType(OmitType(CreateCDDto, ['title', 'originPrice'] as const)) {}
export class UpdateDVDDto extends PartialType(OmitType(CreateDVDDto, ['title', 'originPrice'] as const)) {}