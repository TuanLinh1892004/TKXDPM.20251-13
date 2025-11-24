import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from './product.schema';

@Schema()
export class CD extends Product {
    @Prop({ required: true })
    artists: string[];

    @Prop({ required: true })
    recordLabels: string[];

    @Prop({ required: true })
    tracksListTitle: string;

    @Prop({ required: true })
    tracksListLength: number;

    @Prop({ required: true })
    genre: string;
}

export const CDSchema = SchemaFactory.createForClass(CD);