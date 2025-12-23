import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import type { ObjectId } from 'mongoose';
import { User } from '../../user/schemas/user.schema';

export const MAX_PRODUCTS_DELETEABLE_PER_DAY: number = 20;
export const MAX_PRODUCTS_DELETEABLE_PER_BATCH: number = 10;

export interface History {
    action: "addition" | "editing" | "deletion",
    date: Date,
    productIds: ObjectId[],
    description?: string,
}

@Schema()
export class Manager extends mongoose.Document {
    @Prop({ required: true, unique: true, index: true, ref: User.name })
    email: string;

    @Prop({ required: true, default: 0 })
    deleted: number;

    @Prop({ required: true })
    date: Date;

    @Prop({ required: true, default: [] })
    history: History[]
}

export const ManagerSchema = SchemaFactory.createForClass(Manager);
export type ManagerDocument = mongoose.HydratedDocument<Manager>;