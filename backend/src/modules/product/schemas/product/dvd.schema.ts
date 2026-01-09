import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from '../product.schema';
import mongoose from 'mongoose';

export enum DiscType  {
    bluray = 'bluray', 
    hddvd = 'hddvd'
};

export interface DVDAdditional {
    releaseDate?: Date;
    genre?: string;
}

@Schema()
export class DVD extends Product {
    @Prop({ required: true, enum: Object.values(DiscType) })
    discType: DiscType;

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

    @Prop({ type: Object })
    additional?: DVDAdditional;
}

export const DVDSchema = SchemaFactory.createForClass(DVD);
export type DVDDocument = mongoose.HydratedDocument<DVD>;