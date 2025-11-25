import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

export const coverTypes = ['paperback', 'hardcover'];

@Schema()
export class Book extends Product {
    @Prop({ required: true })
    authors: string[];

    @Prop({ required: true, enum: coverTypes })
    coverType: string; // paperback, hardcover

    @Prop({ required: true })
    publisher: string;

    @Prop({ required: true })
    publicationDate: Date;
}

export const BookSchema = SchemaFactory.createForClass(Book);