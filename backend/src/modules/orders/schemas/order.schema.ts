import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { OrderItemSchema } from './order-item.schema';

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ required: true })
  customer_name: string;

  @Prop({ required: true })
  customer_phone: string;

  @Prop({ required: true })
  customer_email: string;

  @Prop({ required: true })
  shipping_address: string;

  @Prop({ required: true })
  shipping_province: string;

  @Prop({ default: 'Vietnam' })
  shipping_country: string;

  @Prop({ required: true })
  subtotal_excl_vat: number;

  @Prop({ required: true })
  vat_amount: number;

  @Prop({ required: true })
  subtotal_incl_vat: number;

  @Prop({ required: true })
  shipping_fee: number;

  @Prop({ required: true })
  total_amount: number;

  @Prop({ default: 'PENDING' })
  status: string;

  @Prop({ type: [OrderItemSchema], default: [] })
  items: any[];
}

export const OrderSchema = SchemaFactory.createForClass(Order);
