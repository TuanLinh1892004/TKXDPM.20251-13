import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from '../product.schema';
import mongoose from 'mongoose';

export enum Cover {
    paperback = "paperback", 
    hardcover = "hardcover",
};

export interface BookAdditional {
    numberOfPages?: number;
    language?: string;
    genre?: string;
}

@Schema()
export class Book extends Product {
    @Prop({ required: true })
    authors: string[];

    @Prop({ required: true, enum: Object.values(Cover), type: String })
    coverType: Cover;

    @Prop({ required: true })
    publisher: string;

    @Prop({ required: true, type: Date })
    publicationDate: Date;

    @Prop({ type: Object })
    additional?: BookAdditional;
}

export const BookSchema = SchemaFactory.createForClass(Book);
export type BookDocument = mongoose.HydratedDocument<Book>;