import { Module } from "@nestjs/common";
import { PaymentController } from "./payment.controller";
import { PaymentService } from "./payment.service";
import { MongooseModule } from "@nestjs/mongoose";
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { HttpModule } from "@nestjs/axios";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { VietQRGateway } from "./gateways/vietqr.gateway";
import { QR_GATEWAY } from "./gateways/interfaces/qr.interface";
import { CARD_GATEWAY } from "./gateways/interfaces/card.interface";
import { PaypalGateway } from "./gateways/paypal.gateway";
import { OrderModule } from "../order/order.module";
import { CurrencyModule } from "../currency/currency.module";

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Payment.name, schema: PaymentSchema },
        ]),
        HttpModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                timeout: Number(config.get<string>("HTTP_TIMEOUT")),
                maxRedirects: Number(config.get<string>("HTTP_MAX_REDIRECTS"))
            })
        }),
        CurrencyModule,
    ],
    controllers: [PaymentController],
    providers: [
        PaymentService,
        {
            provide: QR_GATEWAY,
            useClass: VietQRGateway
        },
        {
            provide: CARD_GATEWAY,
            useClass: PaypalGateway
        }
    ],
    exports: [PaymentService]
})
export class PaymentModule { }