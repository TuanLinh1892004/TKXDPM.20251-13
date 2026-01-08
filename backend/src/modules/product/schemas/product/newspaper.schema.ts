import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Product } from '../product.schema';
import mongoose from 'mongoose';

export interface NewspaperAdditional {
    issueNumber?: string;
    publicationFrequency?: string;
    issn?: string;
    language?: string;
    sections?: string;
}

@Schema()
export class Newspaper extends Product {
    @Prop({ required: true })
    editorInChief: string;

    @Prop({ required: true })
    publisher: string;

    @Prop({ required: true })
    publicationDate: Date;

    @Prop({ type: Object })
    additional?: NewspaperAdditional;
}

export const NewspaperSchema = SchemaFactory.createForClass(Newspaper);
export type NewspaperDocument = mongoose.HydratedDocument<Newspaper>;