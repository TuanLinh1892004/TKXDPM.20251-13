import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true, unique: true })
  barcode: string;

  @Prop({ type: String })
  description: string;

  @Prop()
  height_cm: number;

  @Prop()
  width_cm: number;

  @Prop()
  length_cm: number;

  @Prop({ required: true })
  weight_gram: number;

  @Prop({ required: true })
  original_price: number;

  @Prop({ required: true })
  current_price: number;

  @Prop({ required: true })
  stock_quantity: number;

  @Prop({ default: 'ACTIVE' })
  status: string;

  @Prop()
  category_id: string;

  @Prop()
  created_by: string;

  @Prop()
  updated_by: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
