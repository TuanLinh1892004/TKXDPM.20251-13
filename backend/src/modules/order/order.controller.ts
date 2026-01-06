import { Body, Controller, Param, Post, Get, Query, Patch, UseGuards, Req, Delete } from "@nestjs/common";
import { OrderService } from "./order.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@Controller('order')
export class OrderController {
    constructor(
        private readonly orderService: OrderService
    ) {}

    @Get('/provinces')
    getProvinces() {
        return this.orderService.getProvinces();
    }

    @Get('/vat')
    getVAT() {
        return this.orderService.getVAT();
    }

    @Get('/order-expires-time')
    getOrderExpiresTime() {
        return this.orderService.getOrderExpiresTime();
    }

    @Post('/fee')
    calculateFee(@Body() body: any) {
        return this.orderService.calculateFee(body);
    }

    @Post('/check-quantity')
    checkQuantity(@Body() body: any) {
        return this.orderService.checkQuantity(body);
    }

    @Post('/create-order')
    createOrder(@Body() body: any) {
        return this.orderService.createOrder(body);
    }

    @Post('/pay-order/:id')
    payOrder(@Param('id') id: any) {
        return this.orderService.payOrder(id);
    }

    @Get('/orders')
    getOrders(@Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.orderService.getOrders(skip, limit);
    }

    @Get('/product-manager/:email')
    getOrdersByProductManager(@Param('email') email: string, @Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.orderService.getOrdersByProductManager(email, skip, limit);
    }

    @Get('/order/:id')
    getOrder(@Param('id') id: any) {
        return this.orderService.getOrderById(id);
    }

    @Get('/customer/:email')
    getOrdersByCustomer(@Param('email') email: string, @Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.orderService.getOrdersByCustomer(email, skip, limit);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/product-manager/reject/:id')
    rejectOrder(@Req() req: any, @Param('id') id: any) {
        return this.orderService.rejectOrder(req.user, id);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/product-manager/deliver/:id')
    deliverOrder(@Req() req: any, @Param('id') id: any) {
        return this.orderService.deliverOrder(req.user, id);
    }

    @Get('/cancel')
    cancelOrder(@Query('token') token: any) {
        return this.orderService.cancelOrder(token);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('/product-manager/delete/:id')
    deleteOrder(@Req() req: any, @Param('id') id: any) {
        return this.orderService.deleteOrder(req.user, id);
    }
}