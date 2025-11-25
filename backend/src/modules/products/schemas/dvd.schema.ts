import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

export const discTypes = ['Blu-ray', 'HD-DVD'];

@Schema()
export class DVD extends Product {
    @Prop({ required: true, enum: discTypes })
    discType: string;

    @Prop({ required: true })
    director: string;

    @Prop({ required: true })
    runtime: number;

    @Prop({ required: true })
    studio: string;

    @Prop({ required: true })
    language: string;

    @Prop({ required: true })
    subtitles: string[];
}

export const DVDSchema = SchemaFactory.createForClass(DVD);