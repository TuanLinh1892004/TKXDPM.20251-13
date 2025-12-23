import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Payment } from "./schemas/payment.schema";
import { Model } from "mongoose";
import { CreatePaymentDto } from "./dto/create-payment.dto";

@Injectable()
export class PaymentService {
    constructor(
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    ) {}

    async createPayment(dto: CreatePaymentDto): Promise<Payment> {
        const newPayment = await (new this.paymentModel({
            orderId: dto.orderId,
            method: "qr",
            value: dto.value,
            url: "",
            isPaid: false
        })).save();

        return newPayment;
    }
}