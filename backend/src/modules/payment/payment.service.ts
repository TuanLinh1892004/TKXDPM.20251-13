import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Payment, PaymentStatus } from "./schemas/payment.schema";
import { Model, ObjectId } from "mongoose";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { QR_GATEWAY } from "./gateways/interfaces/qr.interface";
import type { QRInterface } from "./gateways/interfaces/qr.interface";
import { CARD_GATEWAY } from "./gateways/interfaces/card.interface";
import type { CardInterface } from "./gateways/interfaces/card.interface";
import { encodeToNumber } from "@/helpers/encode";
import { ConfigService } from "@nestjs/config";

const MAX_LIMIT_PAYMENTS = 10000000;

/*
ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
COUPLING:
Mức độ: Common Coupling + Stamp Coupling
Với lớp nào: QRInterface (VietQRGateway), CardInterface (PaypalGateway), ConfigService
Lý do: PaymentService phụ thuộc vào 2 gateway implementation thông qua interfaces (tốt).
       Tuy nhiên:
       - Constructor đưa vào cả 2 QRInterface và CardInterface, service phải biết 
         cả hai payment methods
       - Dependency Injection của 2 gateway khiến PaymentService phải quyết định 
         choose gateway dựa trên method (hardcoded if-else logic)
       - Sử dụng ConfigService để lấy FE_URL từ environment
       Nếu thêm payment method mới, phải modify PaymentService.

COHESION:
Mức độ: Functional Cohesion (tốt)
Giữa các thành phần: Các method (createPayment, getPaymentById, getPayments, checkPayment)
                     đều liên quan đến quản lý Payment:
                     - createPayment: tạo payment mới và gọi gateway tương ứng
                     - getPaymentById: lấy payment info
                     - getPayments: list payments
                     - checkPayment: kiểm tra status payment từ gateway
Lý do: Tất cả methods đều phục vụ mục đích duy nhất là xử lý payment operations.
       Không có mixed responsibilities hoặc unrelated logic.
*/

@Injectable()
export class PaymentService {
  constructor(
    private readonly config: ConfigService,
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @Inject(QR_GATEWAY) private readonly qr: QRInterface,
    @Inject(CARD_GATEWAY) private readonly card: CardInterface,
  ) { }

  // create payment base on method
  async createPayment(dto: CreatePaymentDto): Promise<Payment> {
    const payment = await new this.paymentModel({
      orderId: dto.orderId,
      method: dto.method,
      value: dto.value,
    }).save();

    if (dto.method == 'qr') {
      payment.data = await this.qr.createPayment({
        id: payment._id.toString(),
        value: dto.value,
        description: dto.description,
        nextUrl: this.config.get<string>("FE_URL") ? (this.config.get<string>("FE_URL") + `/order/${payment.orderId}`) : undefined,
      });
      const newPayment = await payment.save();
      return newPayment;
    } else if (dto.method == 'card') {
      payment.data = await this.card.createPayment({
        id: payment._id.toString(),
        value: dto.value,
        description: dto.description,
        nextUrl: this.config.get<string>("FE_URL") ? (this.config.get<string>("FE_URL") + `/order/${payment.orderId}`) : undefined,
      });
      const newPayment = await payment.save();
      return newPayment;
    } else throw new BadRequestException('Invalid Method');
  }

  async getPaymentById(id: string): Promise<Payment> {
    const payment = await this.paymentModel.findById(id);
    if (!payment) throw new BadRequestException('Payment not found');
    return payment;
  }

  async getPayments(skip: any = 0, limit: any = MAX_LIMIT_PAYMENTS): Promise<Payment[]> {
    skip = Number(skip);
    limit = Number(limit);
    return this.paymentModel.find().sort({ _id: -1 }).skip(skip).limit(limit).exec();
  }

  // update payment status
  async checkPayment(id: string): Promise<PaymentStatus> {
    const payment = await this.paymentModel.findById(id).exec();
    if (!payment) throw new BadRequestException('Payment not found');
    if (payment.method == 'qr') {
      return await this.qr.getStatus({ id: payment._id.toString() });
    } else if (payment.method == 'card') {
      if (!payment.data || !payment.data.selfGet || !payment.data.capture) throw new BadRequestException('Invalid payment');
      try {
        return await this.card.capturePayment({ url: payment.data.capture.url, id: payment._id.toString() });
      } catch (error) {
        
      }
      return await this.card.getStatus({ url: payment.data.selfGet.url });
    } else throw new BadRequestException('Payment method unknown');
  }
}
