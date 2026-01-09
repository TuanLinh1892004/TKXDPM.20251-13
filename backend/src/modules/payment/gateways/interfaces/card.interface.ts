import { CardCapturePayment, CardCreatePaymentDto, CardGetStatus } from "@/modules/payment/dto/create-payment.dto";
import { PaymentStatus } from "@/modules/payment/schemas/payment.schema";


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

/*
ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
COUPLING:
Mức độ: Low Coupling (tốt)
Với lớp nào: Không phụ thuộc lớp nào (chỉ là interface contract)
Lý do: CardInterface là interface định nghĩa contract cho card/credit card payment gateways.
       Nó không phụ thuộc vào implementations cụ thể (PaypalGateway).
       Các implementations phụ thuộc vào interface này thông qua "Dependency Inversion Principle".
       CARD_GATEWAY Symbol dùng cho Dependency Injection.

COHESION:
Mức độ: Functional Cohesion (tốt)
Giữa các thành phần: CardInterface định nghĩa 3 methods liên quan đến Card payments:
                     - createPayment: tạo payment order
                     - getStatus: kiểm tra status payment
                     - capturePayment: capture the payment (confirm charge)
Lý do: Interface có mục đích duy nhất: định nghĩa contract cho card payment gateways.
       Tất cả methods đều liên quan đến card payment operations.
       CardResponse chứa URLs cần thiết cho payment flow (self, approve, capture URLs).
*/

export interface CardInterface {
    createPayment(dto: CardCreatePaymentDto): Promise<CardResponse>;
    getStatus(dto: CardGetStatus): Promise<PaymentStatus>;
    capturePayment(dto: CardCapturePayment): Promise<PaymentStatus>;
}