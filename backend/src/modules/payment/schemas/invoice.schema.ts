import { Schema, SchemaFactory, Prop } from "@nestjs/mongoose";
import mongoose from "mongoose";

export const providers = [
    "vietqr",
    "paypal"
];

export const invoiceStatuses = [
    "pending",
    "paid",
    "failed"
]

@Schema({ timestamps: true })
export class Invoice extends mongoose.Document {
    @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'Order' })
    orderId: string;

    @Prop({ require: true })
    amount: number; // VND

    @Prop({ required: true })
    description: string;

    @Prop({ required: true, enum: providers })
    provider: string;

    @Prop({ enum: invoiceStatuses, default: "pending" })
    status: string;

    @Prop({ default: null })
    transactionCode?: string;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);