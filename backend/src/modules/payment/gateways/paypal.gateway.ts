import { BadRequestException, Injectable } from "@nestjs/common";
import { CardCapturePayment, CardCreatePaymentDto, CardGetStatus } from "../dto/create-payment.dto";
import { CardInterface, CardResponse } from "./interfaces/card.interface";
import { PaymentStatus } from "../schemas/payment.schema";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { CurrencyService } from "@/modules/currency/currency.service";
import { encodeToNumber } from "@/helpers/encode";

@Injectable()
export class PaypalGateway implements CardInterface {
    constructor(
        private readonly config: ConfigService,
        private readonly http: HttpService,
        private readonly currencyService: CurrencyService,
    ) { }

    private statusMap(str: string): PaymentStatus {
        switch (str) {
            case 'CREATED': return 'pending';
            case 'APPROVED': return 'pending';
            case 'COMPLETED': return 'succeeded';
            case 'CANCELLED': return 'canceled';
            case 'VOIDED': return 'failed';
            default: return 'failed';
        }
    }

    private parseLinks(links: { href: string; rel: string; method: string }[]): CardResponse {
        let selfGet = { url: `` };
        let approve = { url: `` };
        let capture = { url: `` };
        for (let i = 0; i < links.length; i++) {
            if (links[i].rel == 'self' && links[i].method == 'GET') {
                selfGet = { url: links[i].href }
            }
            else if (links[i].rel == 'approve' && links[i].method == 'GET') {
                approve = { url: links[i].href }
            }
            else if (links[i].rel == 'capture' && links[i].method == 'POST') {
                capture = { url: links[i].href }
            }
        };
        return {
            selfGet: selfGet,
            approve: approve,
            capture: capture
        }
    }

    private async getAccessToken(): Promise<string> {
        const url = `https://api-m.sandbox.paypal.com/v1/oauth2/token`;
        const payload = { grant_type: 'client_credentials' };
        const config = {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            auth: {
                username: this.config.getOrThrow<string>("PAYPAL_CLIENT_ID"),
                password: this.config.getOrThrow<string>("PAYPAL_CLIENT_SECRET"),
            },
        }
        try {
            const { data } = await firstValueFrom(
                this.http.post<{
                    access_token: string
                }>(url, payload, config)
            );
            return data.access_token
        } catch {
            throw new BadRequestException("Cannot create paypal access token")
        }
    }

    async createPayment(dto: CardCreatePaymentDto): Promise<CardResponse> {
        const token = await this.getAccessToken();
        const url = `https://api-m.sandbox.paypal.com/v2/checkout/orders`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                'PayPal-Request-Id': encodeToNumber(dto.id.toString()).toString(),
                'Authorization': `Bearer ${token}`,
            },
        }
        const value = (await this.currencyService.convert({ value: dto.value, from: "VND", to: "USD" })).toFixed(2);
        const payload = {
            intent: "CAPTURE",
            application_context: {
                return_url: dto.nextUrl ? dto.nextUrl : `https://www.google.com/`,
                cancel_url: dto.nextUrl ? dto.nextUrl : `https://www.google.com/`,
                user_action: "PAY_NOW"
            },
            purchase_units: [
                {
                    amount: {
                        currency_code: "USD",
                        value: value.toString(),
                        breakdown: {
                            item_total: {
                                currency_code: "USD",
                                value: value.toString(),
                            },
                        },
                    },
                    items: [
                        {
                            name: dto.description,
                            unit_amount: {
                                currency_code: "USD",
                                value: value.toString(),
                            },
                            quantity: "1",
                        }
                    ]
                },
            ],
        };
        try {
            const { data } = await firstValueFrom(
                this.http.post<{
                    links: { href: string; rel: string; method: string }[]
                }>(url, payload, config)
            );
            return this.parseLinks(data.links);
        } catch(error) {
            throw new BadRequestException("PayPal create payment failed")
        }
    }

    async getStatus(dto: CardGetStatus): Promise<PaymentStatus> {
        const token = await this.getAccessToken();
        const config = {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        }
        try {
            const { data } = await firstValueFrom(
                this.http.get<{ status: string }>(dto.url, config)
            );
            return this.statusMap(data.status);
        } catch {
            throw new BadRequestException("PayPal payment invalid");
        }
    }

    async capturePayment(dto: CardCapturePayment): Promise<PaymentStatus> {
        const token = await this.getAccessToken();
        const config = {
            headers: {
                'PayPal-Request-Id': encodeToNumber(dto.id.toString()).toString(),
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        }
        try {
            const { data } = await firstValueFrom(
                this.http.post<{ status: string }>(dto.url, {}, config)
            );
            return this.statusMap(data.status);
        } catch (error) {
            throw new BadRequestException("PayPal payment invalid");
        }
    }
}