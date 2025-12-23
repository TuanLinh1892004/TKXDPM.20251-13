import { Order } from '../../order/schemas/order.schema';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import type { ObjectId } from 'mongoose';

export enum PaymentMethod {
    qr = "qr",
    card = "card"
}

@Schema()
export class Payment extends mongoose.Document {
    @Prop({ required: true, ref: Order.name })
    orderId: ObjectId;

    @Prop({ required: true, enum: Object.values(PaymentMethod), default: "qr" })
    method: PaymentMethod;

    @Prop({ required: true })
    value: number;

    @Prop({ required: true })
    url: string;

    @Prop({ required: true, default: false })
    isPaid: boolean;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
export type PaymentDocument = mongoose.HydratedDocument<Payment>;