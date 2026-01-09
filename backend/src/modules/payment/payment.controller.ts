import { PaymentService } from "@/modules/payment/payment.service";
import { Controller, Get, Param, Query, Post } from "@nestjs/common";

/*
ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
COUPLING:
Mức độ: Stamp Coupling
Với lớp nào: PaymentService
Lý do: PaymentController chỉ phụ thuộc vào PaymentService qua constructor (dependency injection).
       Điều này là standard pattern trong NestJS controllers. Controller không biết 
       về gateway implementations hay business logic details.

COHESION:
Mức độ: Functional Cohesion (tốt)
Giữa các thành phần: Tất cả endpoints đều liên quan đến Payment operations:
                     - getPaymentById: lấy payment info
                     - getPayments: list payments
                     - checkPayment: kiểm tra status
Lý do: Tất cả methods đều phục vụ mục đích duy nhất là mapping HTTP requests 
       cho Payment-related operations.
*/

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
}