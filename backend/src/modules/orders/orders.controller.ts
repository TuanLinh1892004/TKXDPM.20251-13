import { Body, Controller, Param, Post, Get } from "@nestjs/common";
import { OrdersService } from "./orders.service";

@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService
    ) {}

    @Post()
    create(@Body() body: any) {
        return this.ordersService.create(body);
    }

    @Get('fee/:id')
    getFeeById(@Param('id') id: string) {
        return this.ordersService.getFeeById(id);
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.ordersService.getById(id);
    }

    @Get()
    getAll() {
        return this.ordersService.getAll();
    }
}