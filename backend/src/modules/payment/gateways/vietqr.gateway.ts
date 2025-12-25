import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { generateSignature } from '../../../helpers/vietqr';
import { firstValueFrom } from "rxjs";
import { QRCreatePaymentDto } from "../dto/create-payment.dto";
import { QRInterface, QRResponse } from "./interfaces/qr.interface";
import { PaymentStatus } from "../schemas/payment.schema";

@Injectable()
export class VietQRGateway implements QRInterface {
    constructor(
        private readonly config: ConfigService,
        private readonly http: HttpService,
    ) { }

    private get authorization() {
        return {
            headers: {
                'x-client-id': this.config.getOrThrow<string>('PAYOS_CLIENT_ID'),
                'x-api-key': this.config.getOrThrow<string>('PAYOS_API_KEY'),
            },
        };
    }

    private statusMap(str: string): PaymentStatus {
        switch (str) {
            case 'PENDING':
                return 'pending';
            case 'CANCELLED':
                return 'canceled';
            case 'PAID':
                return 'succeeded';
            default:
                return 'failed';
        }
    }

    async createPayment(dto: QRCreatePaymentDto): Promise<QRResponse> {
        console.log(dto);

        const url = `https://api-merchant.payos.vn/v2/payment-requests`;
        const dataForSignature = {
            orderCode: Number(dto.id),
            amount: dto.value,
            description: dto.description,
            cancelUrl: 'https://example.com/cancel',
            returnUrl: 'https://example.com/return',
        };
        const signature = generateSignature(
            dataForSignature,
            this.config.getOrThrow<string>('PAYOS_CHECKSUM_KEY'),
        );

        const payload = {
            ...dataForSignature,
            signature,
        };
        try {
            const { data } = await firstValueFrom(
                this.http.post<{
                    data: {
                        status: string,
                        checkoutUrl: string,
                        qrCode: string
                    },
                }>(url, payload, this.authorization),
            );
            return {
                status: this.statusMap(data.data.status),
                checkoutUrl: data.data.checkoutUrl,
                qrCode: data.data.qrCode
            };
        } catch {
            throw new BadRequestException("QR create payment failed")
        }
    }

    async getStatus(id: number): Promise<PaymentStatus> {
        try {
            const url = `https://api-merchant.payos.vn/v2/payment-requests/${id}`;
            const { data } = await firstValueFrom(
                this.http.get<{
                    data: {
                        status: string,
                    },
                }>(url, this.authorization),
            );
            return this.statusMap(data.data.status); 
        } catch {
            throw new BadRequestException("QR create payment failed")
        }
    }

    async cancelPayment(id: number): Promise<PaymentStatus> {
        try {
            const url = `https://api-merchant.payos.vn/v2/payment-requests/${id}/cancel`;
            const payload = {
                cancellationReason: "Changed my mind"
            }
            const { data } = await firstValueFrom(
                this.http.post<{
                    data: {
                        status: string,
                    },
                }>(url, payload, this.authorization)
            );

            return this.statusMap(data.data.status);
        } catch {
            return "failed";
        }
    }
}