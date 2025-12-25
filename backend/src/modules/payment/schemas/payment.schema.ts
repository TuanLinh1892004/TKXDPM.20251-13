import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export type PaymentMethod = "qr" | "card"

export type PaymentStatus = 'pending' | 'succeeded' | 'canceled' | 'failed';

@Schema({ timestamps: true })
export class Payment extends mongoose.Document {
    @Prop({ required: true })
    orderId: string;

    @Prop({ required: true, default: "qr" })
    method: PaymentMethod;

    @Prop({ required: true })
    value: number;

    @Prop({ required: true, default: 'pending' })
    status: PaymentStatus;

    @Prop({ type: Object })
    data?: Object;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
export type PaymentDocument = mongoose.HydratedDocument<Payment>;