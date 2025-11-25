import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

@Schema()
export class OrderItem extends mongoose.Document {
    @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'Product' })
    productId: string;

    @Prop({ required: true})
    productWeight: string;

    @Prop({ required: true })
    quantity: number;

    @Prop({ required: true })
    unitPrice: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);