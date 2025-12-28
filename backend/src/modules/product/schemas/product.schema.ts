import type { Image } from '../../cloud/configs/image.config';
import { User } from '../../user/schemas/user.schema';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export enum Category {
    book = 0,
    newspaper = 1,
    cd = 2,
    dvd = 3
};

export interface Dimension {
    height?: number; // mm
    width?: number; // mm
    length?: number; // mm
}

export interface CoreDetails {
    barcode?: string;
    title?: string;
    originalValue: number; // VND
    currentPrice: number; // VND
}

export type ProductStatus = "deactivated" | "available";

@Schema({ discriminatorKey: 'type', timestamps: true })
export class Product extends mongoose.Document {
    @Prop({ required: true })
    category: Category;

    @Prop({ type: String })
    description?: string;

    @Prop({ type: Object })
    dimension?: Dimension;

    @Prop({ required: true })
    weight: number; // g

    @Prop({ required: true, type: Object })
    coreDetails: CoreDetails;

    @Prop({ required: true, default: 0 })
    quantity: number;

    @Prop({ required: true, type: String, default: "available" })
    status: ProductStatus;

    @Prop({ required: true, ref: User.name })
    owner: string;

    @Prop({ type: Object })
    image: Image;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
export type ProductDocument = mongoose.HydratedDocument<Product>;