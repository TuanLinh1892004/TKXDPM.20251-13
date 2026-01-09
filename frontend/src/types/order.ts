import { ID } from "./common";
import { PaymentMethod } from "./payment";

export const provinces = [
    "Hanoi",
    "Ho Chi Minh City",
    "Hung Yen",
    "Ninh Binh",
    "Ha Nam",
    "Thanh Hoa",
    "Thua Thien Hue"
];

export type OrderItem = {
    productId: string;
    quantity: number;
}

export type OrderFee = {
    excludeVAT: number;
    includeVAT: number;
    shippingFee: number;
    total: number;
};

export const VAT = 0.1;

export type OrderStatus = 'created' | 'paid' | 'rejected' | 'out of stock' | 'delivered' | 'cancelled';

export type OrderResponse = {
    _id: ID;
    productManagerEmail: string;
    customerEmail: string;
    name: string;
    phone: string;
    address: string;
    province: string;
    items: OrderItem[];
    status: OrderStatus;
    expires: Date;
    fee: OrderFee;
    paymentId?: string;
    cancelToken?: string;
}

export type CalculateFeeRequest = {
    items: OrderItem[];
    province: string;
}

export type CheckQuantityRequest = {
    items: OrderItem[];
}

export type CreateOrderRequest = {
    productManagerEmail: string;
    customerEmail: string;
    name: string;
    phone: string;
    address: string;
    province: string;
    items: OrderItem[];
    method: PaymentMethod;
}