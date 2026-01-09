import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { generateSignature } from '../../../helpers/vietqr';
import { firstValueFrom } from "rxjs";
import { QRCreatePaymentDto, QRGetStatus } from "../dto/create-payment.dto";
import { QRInterface, QRResponse } from "./interfaces/qr.interface";
import { PaymentStatus } from "../schemas/payment.schema";
import { encodeToNumber } from "@/helpers/encode";

@Injectable()
export class VietQRGateway implements QRInterface {
    constructor(
        private readonly config: ConfigService,
        private readonly http: HttpService,
    ) { }

    /*
    ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
    COUPLING:
    Mức độ: Stamp Coupling + External Coupling (thấp)
    Với lớp nào: ConfigService, HttpService, QRInterface
    Lý do: VietQRGateway phụ thuộc vào:
           - ConfigService để lấy API keys (PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY)
           - HttpService để gọi PayOS API
           - Implement QRInterface để tuân thủ contract
           Tuy nhiên, coupling này ở mức chấp nhận được vì:
           - Config keys cần thiết để giao tiếp với external service
           - Implement interface giúp decoupling từ PaymentService
           - HttpService là abstraction của HTTP calls
           Nếu PayOS API thay đổi URL hoặc auth method, chỉ cần update class này.

    COHESION:
    Mức độ: Functional Cohesion (tốt)
    Giữa các thành phần: Các method (createPayment, getStatus, statusMap, authorization)
                         đều liên quan đến PayOS API operations:
                         - createPayment: tạo payment request tới PayOS
                         - getStatus: kiểm tra status từ PayOS
                         - statusMap: mapping PayOS status codes sang internal PaymentStatus
                         - authorization: helper method tạo headers
    Lý do: Tất cả logic đều liên quan đến một payment gateway duy nhất (PayOS).
           Không có mixed responsibilities hoặc unrelated logic.
    */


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
            case 'PENDING': return 'pending';
            case 'CANCELLED': return 'canceled';
            case 'PAID': return 'succeeded';
            default: return 'failed';
        }
    }

    async createPayment(dto: QRCreatePaymentDto): Promise<QRResponse> {
        const url = `https://api-merchant.payos.vn/v2/payment-requests`;
        const dataForSignature = {
            orderCode: encodeToNumber(dto.id.toString()),
            amount: dto.value,
            description: dto.description,
            cancelUrl: dto.nextUrl ? dto.nextUrl : `https://www.google.com/`,
            returnUrl: dto.nextUrl ? dto.nextUrl : `https://www.google.com/`,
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
                checkoutUrl: data.data.checkoutUrl,
                qrCode: data.data.qrCode
            };
        } catch {
            throw new BadRequestException("VietQR create payment failed")
        }
    }

    async getStatus(dto: QRGetStatus): Promise<PaymentStatus> {
        const url = `https://api-merchant.payos.vn/v2/payment-requests/${encodeToNumber(dto.id.toString())}`;
        try {
            const { data } = await firstValueFrom(
                this.http.get<{
                    data: {
                        status: string,
                    },
                }>(url, this.authorization),
            );
            return this.statusMap(data.data.status);
        } catch {
            throw new BadRequestException("VietQR payment id invalid")
        }
    }
}