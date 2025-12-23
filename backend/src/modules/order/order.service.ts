import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Order, ORDER_EXPIRES_TIME, OrderFee, OrderStatus, provinces, VAT } from "./schemas/order.schema";
import { Model, ObjectId } from "mongoose";
import { ProductService } from "../product/product.service";
import { CalculateFeeDto } from "./dto/calculate-fee.dto";
import { CheckQuantityDto } from "./dto/check-quantity.dto";
import { CreateOrderDto } from "./dto/create-order.dto";
import { PaymentService } from "../payment/payment.service";
import { JwtPayload } from "../auth/jwt.strategy";
import { UserService } from "../user/user.service";
import { ProductStatus } from "../product/schemas/product.schema";

const MAX_LIMIT_ORDERS: number = 10000000;

@Injectable()
export class OrderService {
    constructor(
        private readonly productService: ProductService,
        private readonly paymentService: PaymentService,
        private readonly userService: UserService,
        @InjectModel(Order.name) private orderModel: Model<Order>
    ) { }

    getProvinces(): string[] {
        return provinces;
    }

    getVAT(): number {
        return VAT;
    }

    getOrderStatuses(): string[] {
        return Object.values(OrderStatus);
    }

    getOrderExpiresTime(): number {
        return ORDER_EXPIRES_TIME;
    }

    async calculateFee(dto: CalculateFeeDto): Promise<OrderFee> {
        let shippingFee = 0;
        let totalValue = 0;
        let totalWeight = 0;

        for (let i = 0; i < dto.items.length; i++) {
            const product = await this.productService.getProductById(dto.items[i].productId);
            totalValue += dto.items[i].quantity * (product.coreDetails.currentPrice);
            totalWeight += dto.items[i].quantity * product.weight;
        }

        if (["Hanoi", "Ho Chi Minh City"].includes(dto.province)) {
            if (totalWeight < 3000) shippingFee = 22000;
            else shippingFee = 22000 + Math.ceil((totalWeight - 3000) / 500) * 2500;
        } else {
            if (totalWeight < 500) shippingFee = 30000;
            else shippingFee = 30000 + Math.ceil((totalWeight - 500) / 500) * 2500;
        }

        if (totalValue >= 100000) shippingFee = (shippingFee > 25000) ? shippingFee - 25000 : 0;

        return {
            excludeVAT: totalValue,
            includeVAT: Math.round(totalValue * (1 + VAT)),
            shippingFee: shippingFee,
            total: Math.round(totalValue * (1 + VAT)) + shippingFee
        };
    }

    async checkQuantity(dto: CheckQuantityDto): Promise<boolean> {
        for (let i = 0; i < dto.items.length; i++) {
            const product = await this.productService.getProductById(dto.items[i].productId);
            if (dto.items[i].quantity > product.quantity) return false;
        }
        return true;
    }

    async createOrder(dto: CreateOrderDto): Promise<Order> {

        const productIds: any[] = []
        for (let i = 0; i < dto.items.length; i++) {
            if (dto.items[i].quantity < 1) throw new BadRequestException("Invalid amount");
            const product = await this.productService.getProductById(dto.items[i].productId);
            if (product.quantity < dto.items[i].quantity) throw new BadRequestException(`Product ${product._id} not enough units`);
            if (product.owner != dto.productManagerEmail) throw new BadRequestException(`Product ${product._id} invalid`);
            if (product.status != ProductStatus.available) throw new BadRequestException(`Product ${product._id} not available`);
            productIds.push(dto.items[i].productId);
        }
        if (productIds.length != (new Set(productIds)).size) throw new BadRequestException("Products not unique");

        const order = await (new this.orderModel({
            productManagerEmail: dto.productManagerEmail,
            customerEmail: dto.customerEmail,
            name: dto.name,
            phone: dto.phone,
            address: dto.address,
            province: dto.province,
            items: dto.items,
            status: OrderStatus.created,
            expires: new Date(Date.now() + ORDER_EXPIRES_TIME * 1000),
            fee: this.calculateFee({ items: dto.items, province: dto.province })
        })).save();

        for (let i = 0; i < dto.items.length; i++) {
            await this.productService.removeStock(dto.items[i].productId, { quantity: dto.items[i].quantity });
        }

        const payment = await this.paymentService.createPayment({ orderId: order._id.toString(), value: order.fee.total });

        order.paymentId = payment._id.toString();

        const newOrder = await order.save();
        return newOrder;
    }

    async getOrders(skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find().skip(skip).limit(limit).exec();
    }

    async getOrdersByProductManager(email: string, skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find({ productManagerEmail: email }).skip(skip).limit(limit).exec();
    }

    async getOrderById(id: ObjectId): Promise<Order> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) throw new BadRequestException("Order not found");
        return order;
    }

    async getOrdersByCustomer(email: string, skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find({ customerEmail: email }).skip(skip).limit(limit).exec();
    }

    async rejectOrder(reqUser: JwtPayload, id: ObjectId): Promise<Order> {
        const order = await this.orderModel.findById(id);
        if (!order) throw new BadRequestException("Order not found");
        if (order.productManagerEmail != reqUser.email) throw new BadRequestException("Caller doesn't have permission");
        if (order.status == OrderStatus.created) throw new BadRequestException("Order status invalid");
        if (order.expires > new Date()) throw new BadRequestException("Order not expires yet");
        const productManager = await this.userService.getProductManagerByEmail(reqUser.email);
        order.status = OrderStatus.rejected;
        for (let i = 0; i < order.items.length; i++) {
            const product = await this.productService.getProductById(order.items[i].productId);
            await this.productService.addStock(product._id, { quantity: order.items[i].quantity });
        }
        const updatedOrder = await order.save();
        return updatedOrder;
    }

    async deleteOrder(reqUser: JwtPayload, id: ObjectId): Promise<any> {
        const order = await this.orderModel.findById(id);
        if (!order) throw new BadRequestException("Order not found");
        if (order.productManagerEmail != reqUser.email) throw new BadRequestException("Caller doesn't have permission");
        if (order.status == OrderStatus.rejected) throw new BadRequestException("Order status invalid");
        const productManager = await this.userService.getProductManagerByEmail(reqUser.email);
        await this.orderModel.findByIdAndDelete(id);
        return `Order ${id} deleted successfully`;
    }
}