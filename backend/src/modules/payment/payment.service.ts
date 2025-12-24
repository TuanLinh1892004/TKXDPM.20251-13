import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Payment, PaymentMethod } from "./schemas/payment.schema";
import { Model, ObjectId } from "mongoose";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";

const MAX_LIMIT_PAYMENTS = 10000000;

@Injectable()
export class PaymentService {
    constructor(
        private readonly http: HttpService,
        @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    ) { }

    async test() {
        try {
            const { data } = await firstValueFrom(
                this.http.get(
                    "http://localhost:3000/api/v1/user/users"
                )
            );
            return data;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    async createPayment(dto: CreatePaymentDto): Promise<Payment> {
        const newPayment = await (new this.paymentModel({
            orderId: dto.orderId,
            method: PaymentMethod.vietqr,
            value: dto.value,
            url: "",
            isPaid: false
        })).save();

        /// TODO: create qr/card page fo user to puschase`


        return newPayment;
    }

    async getPaymentById(id: ObjectId): Promise<Payment> {
        const payment = await this.paymentModel.findById(id);
        if (!payment) throw new BadRequestException("Payment not found");
        return payment;
    }

    async getPayments(skip: any = 0, limit: any = MAX_LIMIT_PAYMENTS): Promise<Payment[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.paymentModel.find().skip(skip).limit(limit).exec();
    }

    // async changeMethod(id: ObjectId, ) {

    // }
}