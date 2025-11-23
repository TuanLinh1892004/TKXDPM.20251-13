import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ required: true })
  order_id: string;

  @Prop({ required: true })
  method: string; // QR or CREDIT_CARD

  @Prop()
  provider: string; // PAYPAL or VIETQR

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'VND' })
  currency: string;

  @Prop()
  transaction_code: string;

  @Prop({ default: 'PENDING' })
  status: string;

  @Prop()
  paid_at: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
