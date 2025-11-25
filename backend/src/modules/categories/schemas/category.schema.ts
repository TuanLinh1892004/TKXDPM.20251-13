import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';

export const categories = [
    'book', 
    'newspaper', 
    'cd', 
    'dvd'
];

@Schema()
export class Category extends Document {
    @Prop({ required: true, unique: true, enum: categories })
    category: string;
}

export type CategoryDocument = HydratedDocument<Category>;
export const CategorySchema = SchemaFactory.createForClass(Category);