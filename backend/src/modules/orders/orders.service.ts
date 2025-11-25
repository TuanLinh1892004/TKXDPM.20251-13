import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Order } from "./schemas/order.schema";
import { Model } from "mongoose";
import { CreateOrderDto } from './dto/create-order.dto';
import { Product } from "../products/schemas/product.schema";

export interface OrderFee {
    excludeVAT: number,
    includeVAT: number,
    shippingFee: number,
    total: number
};

export const VAT = 0.1;

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Order.name) private orderModel: Model<Order>,
        @InjectModel(Product.name) private productModel: Model<Product>
    ) { }

    private calculateFee(order: Order): OrderFee {
        let shippingFee = 0;
        let totalValue = 0;
        let totalWeight = 0;

        for (let i = 0; i < order.items.length; i++) {
            totalValue += order.items[i].quantity * order.items[i].unitPrice;
            totalWeight += order.items[i].quantity * order.items[i].productWeight;
        }

        if (["Hanoi", "Ho Chi Minh City"].includes(order.province)) {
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

    async create(createOrderDto: CreateOrderDto): Promise<Order> {
        let order = { ...createOrderDto };
        let items = [...order.items];

        const updatedItems = await Promise.all(
            items.map(async (item) => {
                const product = await this.productModel.findById(item.productId).exec();
                if (!product) {
                    throw new BadRequestException(`product id ${item.productId} not found`);
                }
                return {
                    productId: item.productId,
                    productWeight: product.weight,
                    quantity: item.quantity,
                    unitPrice: product.currentPrice
                };
            })
        );

        order.items = updatedItems;
        const createdOrder = new this.orderModel(order);
        return createdOrder.save();
    }

    async getFeeById(id: string): Promise<OrderFee> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) throw new BadRequestException("order not found");

        return this.calculateFee(order);
    }

    async getById(id: string): Promise<Order> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) throw new BadRequestException("order not found");
        return order;
    }

    async getAll(): Promise<Order[]> {
        return this.orderModel.find().exec();
    }
}