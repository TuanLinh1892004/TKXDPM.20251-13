import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

@Schema()
export class Book extends Product {
    @Prop({ required: true })
    authors: string[];

    @Prop({ required: true, enum: ['paperback', 'hardcover'] })
    coverType: string; // paperback, hardcover

    @Prop({ required: true })
    publisher: string;

    @Prop({ required: true })
    publicationDate: Date;
}

export const BookSchema = SchemaFactory.createForClass(Book);