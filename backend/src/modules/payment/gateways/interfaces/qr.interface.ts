import { QRCreatePaymentDto, QRGetStatus } from "../../dto/create-payment.dto";
import { PaymentStatus } from "../../schemas/payment.schema";

export const QR_GATEWAY = Symbol("QR_GATEWAY");

export interface QRResponse {
    qrCode: string;
    checkoutUrl: string;
}

export interface QRInterface {
    createPayment(dto: QRCreatePaymentDto): Promise<QRResponse>;
    getStatus(dto: QRGetStatus): Promise<PaymentStatus>;
}