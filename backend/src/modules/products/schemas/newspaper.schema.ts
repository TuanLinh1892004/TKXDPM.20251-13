import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

@Schema()
export class Newspaper extends Product {
    @Prop({ required: true })
    editorInChef: string;

    @Prop({ required: true })
    publisher: string;

    @Prop({ required: true })
    publicationDate: Date;
}

export const NewspaperSchema = SchemaFactory.createForClass(Newspaper);