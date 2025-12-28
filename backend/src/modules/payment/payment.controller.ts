import { Body, Controller, Get, Param, Query, Post, UseGuards } from "@nestjs/common";
import { PaymentService } from "./payment.service";

@Controller('payment')
export class PaymentController {
    constructor(
        private readonly paymentService: PaymentService
    ) {}

    @Get('/payment/:id')
    getPaymentById(@Param('id') id: any) {
        return this.paymentService.getPaymentById(id);
    }

    @Get('/payments')
    getPayments(@Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.paymentService.getPayments(skip, limit);
    }

    @Post('/check/:id')
    checkPayment(@Param('id') id: any) {
        return this.paymentService.checkPayment(id);
    }

    @Get('/pay/:id')
    pay(@Param('id') id: any) {
        return this.paymentService.pay(id);
    }
}