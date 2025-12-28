import { MailModule } from "@/modules/mail/mail.module";
import { OrderController } from "@/modules/order/order.controller";
import { OrderService } from "@/modules/order/order.service";
import { Order, OrderSchema } from "@/modules/order/schemas/order.schema";
import { PaymentModule } from "@/modules/payment/payment.module";
import { ProductModule } from "@/modules/product/product.module";
import { UserModule } from "@/modules/user/user.module";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";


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