import { Payment } from '../../payment/schemas/payment.schema';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import type { ObjectId } from 'mongoose';

export const provinces = [
    "Hanoi",
    "Ho Chi Minh City",
    "Hung Yen",
    "Ninh Binh",
    "Ha Nam",
    "Thanh Hoa",
    "Thua Thien Hue"
];

export interface OrderItem {
    productId: ObjectId;
    quantity: number;
}

export interface OrderFee {
    excludeVAT: number;
    includeVAT: number;
    shippingFee: number;
    total: number;
};

export const VAT = 0.1;

export enum OrderStatus {
    created = 'created',
    paid = 'paid',
    rejected = 'rejected'
}

export const ORDER_EXPIRES_TIME: number = 10*60;

@Schema()
export class Order extends mongoose.Document {
    @Prop({ required: true })
    productManagerEmail: string;

    @Prop({ required: true })
    customerEmail: string;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    phone: string;

    @Prop({ required: true })
    address: string;

    @Prop({ required: true, enum: provinces })
    province: string;

    @Prop({ required: true, type: Array })
    items: OrderItem[];

    @Prop({ required: true, enum: Object.values(OrderStatus) })
    status: OrderStatus;

    @Prop({ required: true })
    expires: Date;

    @Prop({ type: Object })
    fee: OrderFee;

    @Prop({ ref: Payment.name })
    paymentId?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
export type OrderDocument = mongoose.HydratedDocument<Order>;