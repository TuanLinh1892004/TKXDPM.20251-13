import { CardCreatePaymentDto } from "../../dto/create-payment.dto";
import { PaymentStatus } from "../../schemas/payment.schema";

export const CARD_GATEWAY = Symbol("CARD_GATEWAY")

export interface CardResponse {

}

export interface CardInterface {
    createPayment(dto: CardCreatePaymentDto): Promise<CardResponse>;
    getStatus(id: number): Promise<PaymentStatus>;
}