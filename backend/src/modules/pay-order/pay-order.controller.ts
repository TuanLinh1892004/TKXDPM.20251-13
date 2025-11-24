import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { PayOrderService } from './pay-order.service';

@Controller('pay-order')
export class PayOrderController {
    constructor(private readonly service: PayOrderService) { }

    
}
