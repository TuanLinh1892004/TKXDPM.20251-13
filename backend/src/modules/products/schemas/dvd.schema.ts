import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

@Schema()
export class DVD extends Product {
    @Prop({ required: true, enum: ['Blu-ray', 'HD-DVD'] })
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