import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { OrderItem, OrderItemSchema } from './order-item.schema';
import mongoose from 'mongoose';

export const provinces = [
    "Hanoi",
    "Ho Chi Minh City",
    "Hung Yen",
    "Ninh Binh",
    "Ha Nam",
    "Thanh Hoa"
];

@Schema()
export class Order extends mongoose.Document {
    @Prop({ required: true })
    customerName: string;

    @Prop({ required: true })
    phoneNumber: string;

    @Prop({ required: true })
    shippingAddress: string;

    @Prop({ required: true, enum: provinces })
    province: string;

    @Prop({ required: true, type: [OrderItemSchema] })
    items: any[];

    @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' })
    invoiceId?: string
}

export const OrderSchema = SchemaFactory.createForClass(Order);