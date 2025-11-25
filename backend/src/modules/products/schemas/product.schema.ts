import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

@Schema({ discriminatorKey: 'type' })
export class Product extends mongoose.Document {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'Category' })
    categoryId: string;

    @Prop({ required: true })
    weight: number; // g
    
    @Prop({ required: true })
    originPrice: number; // VND

    @Prop({
        required: true,
        validate: {
            validator: function (value: number) {
                return (value >= this.originPrice * 0.3 && value <= this.originPrice * 1.5);
            },
            message: (props) => `currentPrice must be between 30% and 150% of originPrice`,
        }
    })
    currentPrice: number; // VND
}

export const ProductSchema = SchemaFactory.createForClass(Product);