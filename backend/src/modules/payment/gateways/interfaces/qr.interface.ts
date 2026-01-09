import { QRCreatePaymentDto, QRGetStatus } from "@/modules/payment/dto/create-payment.dto";
import { PaymentStatus } from "@/modules/payment/schemas/payment.schema";


export const QR_GATEWAY = Symbol("QR_GATEWAY");

export interface QRResponse {
    qrCode: string;
    checkoutUrl: string;
}

/*
ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
COUPLING:
Mức độ: Low Coupling (tốt)
Với lớp nào: Không phụ thuộc lớp nào (chỉ là interface contract)
Lý do: QRInterface là interface định nghĩa contract cho QR payment gateways.
       Nó không phụ thuộc vào implementations cụ thể (VietQRGateway).
       Các implementations phụ thuộc vào interface này thông qua "Dependency Inversion Principle".
       QR_GATEWAY Symbol dùng cho Dependency Injection.

COHESION:
Mức độ: Functional Cohesion (tốt)
Giữa các thành phần: QRInterface định nghĩa 2 methods liên quan đến QR payments:
                     - createPayment: tạo payment request
                     - getStatus: kiểm tra status
Lý do: Interface có mục đích duy nhất: định nghĩa contract cho QR payment gateways.
       Tất cả methods đều liên quan đến QR payment operations.
*/

export interface QRInterface {
    createPayment(dto: QRCreatePaymentDto): Promise<QRResponse>;
    getStatus(dto: QRGetStatus): Promise<PaymentStatus>;
}