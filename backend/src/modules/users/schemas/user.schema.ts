import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  password_hash: string;

  @Prop()
  full_name: string;

  @Prop({ unique: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ default: 'ACTIVE' })
  status: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
