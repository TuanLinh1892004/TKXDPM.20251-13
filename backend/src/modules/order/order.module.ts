import { Module } from "@nestjs/common";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";
import { MongooseModule } from "@nestjs/mongoose";
import { Order, OrderSchema } from "./schemas/order.schema";
import { ProductModule } from "../product/product.module";
import { PaymentModule } from "../payment/payment.module";
import { UserModule } from "../user/user.module";
import { MailModule } from "../mail/mail.module";

@Module({
    imports: [
        ProductModule,
        PaymentModule,
        UserModule,
        MailModule,
        MongooseModule.forFeature([
            { name: Order.name, schema: OrderSchema },
        ])
    ],
    controllers: [OrderController],
    providers: [OrderService],
    exports: [OrderService]
})
export class OrderModule {}