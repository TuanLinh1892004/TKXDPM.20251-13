import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from '../product.schema';
import mongoose from 'mongoose';

export interface CDTrack {
    title: string;
    length: number;
}

export interface CDAdditional {
    releaseDate?: Date;
}

@Schema()
export class CD extends Product {
    @Prop({ required: true })
    artists: string[];

    @Prop({ required: true })
    recordLabels: string[];

    @Prop({ required: true })
    tracksList: CDTrack[];

    @Prop({ required: true })
    genre: string;

    @Prop({ type: Object })
    additional?: CDAdditional;
}

export const CDSchema = SchemaFactory.createForClass(CD);
export type CDDocument = mongoose.HydratedDocument<CD>;