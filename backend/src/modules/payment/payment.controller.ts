import { Controller, Get, Param, Query } from "@nestjs/common";
import { PaymentService } from "./payment.service";

@Controller('/payment')
export class PaymentController {
    constructor(
        private readonly paymentService: PaymentService
    ) {}

    @Get()
    test() {
        return this.paymentService.test();
    }

    @Get('/payment/:id')
    getPaymentById(@Param('id') id: any) {
        return this.paymentService.getPaymentById(id);
    }

    @Get('/payments')
    getPayments(@Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.paymentService.getPayments(skip, limit);
    }
}