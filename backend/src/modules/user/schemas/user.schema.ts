import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export enum Role {
    administrator = 0,  
    productManager = 1,
}

export const role = {
    administrator: (bitmask: number): boolean => (((bitmask >> Role.administrator) & 1) == 1),
    productManager: (bitmask: number): boolean => (((bitmask >> Role.productManager) & 1) == 1),
}

export const RESET_PASSWORD_EXPIRES_TIME: number = 5*60;

export interface ResetPassword {
    token?: string;
    expires?: Date;
}

@Schema({ timestamps: true })
export class User extends mongoose.Document {
    @Prop({ required: true, unique: true, index: true })
    email: string;

    @Prop({ required: true })
    encodedPassword: string;

    @Prop({ required: true, default: false })
    blocked: boolean;

    @Prop({ required: true, default: 0, min: 0 })
    roleBitmask: number;

    @Prop({ required: true, default: "" })
    name: string;

    @Prop({ type: Object })
    resetPassword?: ResetPassword;
}

export type UserDocument = mongoose.HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);