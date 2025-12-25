import { Injectable } from "@nestjs/common";
import { CardCreatePaymentDto } from "../dto/create-payment.dto";
import { CardInterface, CardResponse } from "./interfaces/card.interface";
import { PaymentStatus } from "../schemas/payment.schema";

@Injectable()
export class PaypalGateway implements CardInterface {
    constructor(
        
    ) { }

    async createPayment(dto: CardCreatePaymentDto): Promise<CardResponse> {
        console.log("paypal");
        return {}
    }

    async getStatus(id: number): Promise<PaymentStatus> {
        return "succeeded";
    }
}