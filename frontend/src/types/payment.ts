export type PaymentMethod = "qr" | "card"

export type PaymentStatus = 'pending' | 'succeeded' | 'canceled' | 'failed';

export type PaymentResponse = {
    _id: string;
    orderId: string;
    method: PaymentMethod;
    value: number;
    data?: any;
}