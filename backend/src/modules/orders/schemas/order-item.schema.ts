import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class OrderItem extends Document {
  @Prop({ required: true })
  product_id: string;

  @Prop({ required: true })
  product_title: string;

  @Prop({ required: true })
  unit_price_excl_vat: number;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  line_total_excl_vat: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);
