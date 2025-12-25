import { QRCreatePaymentDto } from "../../dto/create-payment.dto";
import { PaymentStatus } from "../../schemas/payment.schema";

export const QR_GATEWAY = Symbol("QR_GATEWAY");

export interface QRResponse {
    status: string;
    qrCode: string;
    checkoutUrl: string;
}

export interface QRInterface {
    createPayment(dto: QRCreatePaymentDto): Promise<QRResponse>;
    getStatus(id: number): Promise<PaymentStatus>;
    cancelPayment(id: number): Promise<PaymentStatus>;
}