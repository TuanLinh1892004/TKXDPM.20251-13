import { CardCapturePayment, CardCreatePaymentDto, CardGetStatus } from "../../dto/create-payment.dto";
import { PaymentStatus } from "../../schemas/payment.schema";

export const CARD_GATEWAY = Symbol("CARD_GATEWAY")

export interface CardResponse {
    selfGet: {
        url: string;
    },
    approve: {
        url: string;
    },
    capture: {
        url: string;
    }
}

export interface CardInterface {
    createPayment(dto: CardCreatePaymentDto): Promise<CardResponse>;
    getStatus(dto: CardGetStatus): Promise<PaymentStatus>;
    capturePayment(dto: CardCapturePayment): Promise<PaymentStatus>;
}