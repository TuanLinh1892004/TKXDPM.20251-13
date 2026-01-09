import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Order, ORDER_EXPIRES_TIME, OrderFee, provinces, VAT } from "./schemas/order.schema";
import { Model, ObjectId } from "mongoose";
import { generateToken } from "@/helpers/generate-token";
import { ConfigService } from "@nestjs/config";
import { ProductService } from "@/modules/product/product.service";
import { PaymentService } from "@/modules/payment/payment.service";
import { UserService } from "@/modules/user/user.service";
import { MailService } from "@/modules/mail/mail.service";
import { CalculateFeeDto } from "@/modules/order/dto/calculate-fee.dto";
import { CheckQuantityDto } from "@/modules/order/dto/check-quantity.dto";
import { CreateOrderDto } from "@/modules/order/dto/create-order.dto";
import { JwtPayload } from "@/modules/auth/strategies/jwt.strategy";

const MAX_LIMIT_ORDERS: number = 10000000;

/*
ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
COUPLING:
Mức độ: Common Coupling (tệ nhất)
Với lớp nào: ProductService, PaymentService, MailService, ConfigService
Lý do: OrderService phụ thuộc vào 4 dịch vụ khác nhau qua constructor. Ngoài ra, 
       - phụ thuộc ConfigService để lấy APP_URL (lây thây)
       - phụ thuộc ProductService không chỉ để getProductsByIds mà còn removeStock/addStock
       - phụ thuộc PaymentService để createPayment/checkPayment
       - phụ thuộc MailService để gửi email thông báo
       Điều này tạo ra high coupling, thay đổi bất kỳ dịch vụ nào sẽ ảnh hưởng OrderService.

COHESION:
Mức độ: Procedural Cohesion (trung bình)
Giữa các thành phần: Các method có liên quan đến lifecycle của Order 
                     (calculateFee, checkQuantity, createOrder, payOrder, getOrders, 
                      rejectOrder, deliverOrder, cancelOrder, deleteOrder)
Lý do: Các phương thức liên quan đến quản lý Order và trạng thái của nó. Tuy nhiên:
       - calculateFee, checkQuantity là "helper methods" không phải là core action
       - getOrders, getOrdersByProductManager, getOrderById chỉ là data retrieval
       - Một số methods thực hiện nhiều trách vụ (ví dụ payOrder làm cả check payment, 
         reduce stock, send email) làm giảm cohesion
*/

@Injectable()
export class OrderService {
    constructor(
        private readonly productService: ProductService,
        private readonly paymentService: PaymentService,
        private readonly mailService: MailService,
        private readonly config: ConfigService,
        @InjectModel(Order.name) private orderModel: Model<Order>
    ) { }

    getProvinces(): string[] {
        return provinces;
    }

    getVAT(): number {
        return VAT;
    }

    getOrderExpiresTime(): number {
        return ORDER_EXPIRES_TIME;
    }

    // calculate fee include/exclude VAT and shipping fee
    async calculateFee(dto: CalculateFeeDto): Promise<OrderFee> {
        let shippingFee = 0;
        let totalValue = 0;
        let totalWeight = 0;

        const products = await this.productService.getProductsByIds({ ids: dto.items.map(item => item.productId.toString()) });
        for (let i = 0; i < dto.items.length; i++) {
            totalValue += dto.items[i].quantity * (products[i].coreDetails.currentPrice);
            totalWeight += dto.items[i].quantity * products[i].weight;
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

    // check if stock available
    async checkQuantity(dto: CheckQuantityDto): Promise<boolean> {
        const products = await this.productService.getProductsByIds({ ids: dto.items.map(item => item.productId.toString()) });
        for (let i = 0; i < dto.items.length; i++) {
            if (dto.items[i].quantity > products[i].quantity || products[i].status != 'available') return false;
        }
        return true;
    }

    // create order and payment
    async createOrder(dto: CreateOrderDto): Promise<Order> {
        // check items
        const productIds: any[] = []
        const products = await this.productService.getProductsByIds({ ids: dto.items.map(item => item.productId.toString()) });
        for (let i = 0; i < dto.items.length; i++) {
            if (dto.items[i].quantity < 1) throw new BadRequestException("Invalid amount");
            if (products[i].quantity < dto.items[i].quantity) throw new BadRequestException(`Product ${products[i]._id} not enough units`);
            if (products[i].owner != dto.productManagerEmail) throw new BadRequestException(`Product ${products[i]._id} invalid`);
            if (products[i].status != "available") throw new BadRequestException(`Product ${products[i]._id} not available`);
            productIds.push(dto.items[i].productId);
        }
        if (productIds.length != (new Set(productIds)).size) throw new BadRequestException("Products not unique");

        // create order
        const order = await (new this.orderModel({
            productManagerEmail: dto.productManagerEmail,
            customerEmail: dto.customerEmail,
            name: dto.name,
            phone: dto.phone,
            address: dto.address,
            province: dto.province,
            items: dto.items,
            status: 'created',
            expires: new Date(Date.now() + ORDER_EXPIRES_TIME * 1000),
            fee: await this.calculateFee({ items: dto.items, province: dto.province })
        })).save();

        // create payment
        const payment = await this.paymentService.createPayment({ orderId: order._id.toString(), method: dto.method, value: order.fee.total, description: `Pay to Group13 AIMS` });

        order.paymentId = payment._id.toString();

        const newOrder = await order.save();
        return newOrder;
    }

    // check payment success and reduce product quantity, if 'out of stock', just send mail to user
    async payOrder(id: string): Promise<Order> {
        const order = await this.orderModel.findById(id).exec();
        if (!order) throw new BadRequestException("Order not found");
        if (order.status != 'created') throw new BadRequestException("Order status invalid");
        if (!order.paymentId) throw new BadRequestException("Order paymentId not initialized");
        if (await this.paymentService.checkPayment(order.paymentId) != 'succeeded') throw new BadRequestException('Payment not succeeded');
        // check quantity
        const products = await this.productService.getProductsByIds({ ids: order.items.map(item => item.productId.toString()) });
        const outOfStockIndex = order.items.findIndex((item, i) => products[i].quantity < item.quantity);
        if (outOfStockIndex !== -1) {
            order.status = "out of stock";
            const [updatedOrder] = await Promise.all([
                order.save(),
                this.mailService.notifyUser({
                    email: order.customerEmail,
                    subject: "Order out of stock",
                    content: `Order ${order._id} out of stock, please contact ${order.productManagerEmail} to refund`
                })
            ]);
            return updatedOrder;
        }
        // reduce quantity
        for (let i = 0; i < order.items.length; i++) {
            await this.productService.removeStock(products[i]._id, { quantity: order.items[i].quantity });
        }

        await Promise.all(order.items.map((item, i) => this.productService.removeStock(products[i]._id, { quantity: item.quantity })));

        order.status = "paid";
        const cancelToken = generateToken(); // token for cancel
        const updatedOrder = await order.save();
        await this.mailService.notifyUser({
            email: order.customerEmail,
            subject: "Order paid successfully",
            content: `
                \nOrder ${order._id} paid successfully
                \nClick here to cancel order: ${this.config.get<string>("APP_URL")}/order/cancel?token=${cancelToken}
            `
        })
        return updatedOrder;
    }

    async getOrders(skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find().sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getOrdersByProductManager(email: string, skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find({ productManagerEmail: email }).sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getOrderById(id: ObjectId): Promise<Order> {
        try {
            await this.payOrder(id.toString());
        } catch (error) {
            
        }
        const order = await this.orderModel.findById(id).exec();
        if (!order) throw new BadRequestException("Order not found");
        return order;
    }

    async getOrdersByCustomer(email: string, skip: any = 0, limit: any = MAX_LIMIT_ORDERS): Promise<Order[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.orderModel.find({ customerEmail: email }).sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    // reject order if order expired
    async rejectOrder(reqUser: JwtPayload, id: ObjectId): Promise<Order> {
        const order = await this.orderModel.findById(id);
        if (!order) throw new BadRequestException("Order not found");
        if (order.productManagerEmail != reqUser.email) throw new BadRequestException("Caller doesn't have permission");
        if (order.status != "created") throw new BadRequestException("Order status invalid");
        if (order.expires > new Date()) throw new BadRequestException(`Order only expires after ${ORDER_EXPIRES_TIME} s`);
        order.status = "rejected";
        const updatedOrder = await order.save();
        return updatedOrder;
    }

    // deliver if order paid
    async deliverOrder(reqUser: JwtPayload, id: ObjectId): Promise<Order> {
        const order = await this.orderModel.findById(id);
        if (!order) throw new BadRequestException("Order not found");
        if (order.productManagerEmail != reqUser.email) throw new BadRequestException("Caller doesn't have permission");
        if (order.status != "paid") throw new BadRequestException("Order current status should be paid");
        order.status = "delivered";
        const updatedOrder = await order.save();
        return updatedOrder;
    }

    // cancel if order paid
    async cancelOrder(token: string): Promise<Order> {
        const order = await this.orderModel.findOne({ cancelToken: token });
        if (!order) throw new BadRequestException("Order not found");
        if (order.status != "paid") throw new BadRequestException("Order status invalid");

        await Promise.all(order.items.map(item => this.productService.addStock(item.productId, { quantity: item.quantity })));

        order.cancelToken = undefined;
        order.status = "cancelled";
        const updatedOrder = await order.save();
        return updatedOrder;
    }

    // delete if order get it's final state
    async deleteOrder(reqUser: JwtPayload, id: ObjectId): Promise<any> {
        const order = await this.orderModel.findById(id);
        if (!order) throw new BadRequestException("Order not found");
        if (order.productManagerEmail != reqUser.email) throw new BadRequestException("Caller doesn't have permission");
        if (
            order.status != "rejected" &&
            order.status != "delivered" &&
            order.status != 'cancelled'
        ) throw new BadRequestException("Order current status invalid");
        await this.orderModel.findByIdAndDelete(id);
        return `Order ${id} deleted successfully`;
    }
}