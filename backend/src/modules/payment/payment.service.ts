import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Payment } from "./schemas/payment.schema";
import { Model, ObjectId } from "mongoose";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { QR_GATEWAY } from "./gateways/interfaces/qr.interface";
import type { QRInterface } from "./gateways/interfaces/qr.interface";
import { CARD_GATEWAY } from "./gateways/interfaces/card.interface";
import type { CardInterface } from "./gateways/interfaces/card.interface";
import { encodeToNumber } from "@/helpers/encode";

const MAX_LIMIT_PAYMENTS = 10000000;

@Injectable()
export class PaymentService {
    constructor(
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
        @Inject(QR_GATEWAY) private readonly qr: QRInterface,
        @Inject(CARD_GATEWAY) private readonly card: CardInterface,
    ) { }

    // create payment base on method
    async createPayment(dto: CreatePaymentDto): Promise<Payment> {
        const payment = await (new this.paymentModel({
            orderId: dto.orderId,
            method: dto.method,
            value: dto.value,
            status: "pending",
        })).save();

        if (dto.method == "qr") {
            payment.data = (await this.qr.createPayment({ id: encodeToNumber(payment._id.toString()), value: dto.value, description: dto.description }));
            const newPayment = await payment.save();
            return newPayment;
        }
        else if (dto.method == "card") {
            payment.data = (await this.card.createPayment({}));
            const newPayment = await payment.save();
            return newPayment;
        }
        else throw new BadRequestException("Invalid Method");
    }

    async getPaymentById(id: string): Promise<Payment> {
        const payment = await this.paymentModel.findById(id);
        if (!payment) throw new BadRequestException("Payment not found");
        return payment;
    }

    async getPayments(skip: any = 0, limit: any = MAX_LIMIT_PAYMENTS): Promise<Payment[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.paymentModel.find().skip(skip).limit(limit).exec();
    }

    // update payment status
    async checkPayment(id: string): Promise<Payment> {
        const payment = await this.paymentModel.findById(id).exec();
        if (!payment) throw new BadRequestException("Payment not found");
        if (payment.method == 'qr') {
            payment.status = await this.qr.getStatus(encodeToNumber(payment._id.toString()));
            const updatedPayment = await payment.save();
            return updatedPayment;
        }
        else if (payment.method == 'card') {
            payment.status = await this.card.getStatus(encodeToNumber(payment._id.toString()));
            const updatedPayment = await payment.save();
            return updatedPayment;
        }
        else throw new BadRequestException("Payment method unknown");
    }
}