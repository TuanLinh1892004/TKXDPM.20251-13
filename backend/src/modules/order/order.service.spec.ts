import { MailService } from '@/modules/mail/mail.service';
import { OrderService } from '@/modules/order/order.service';
import { Order } from '@/modules/order/schemas/order.schema';
import { PaymentService } from '@/modules/payment/payment.service';
import { ProductService } from '@/modules/product/product.service';
import { UserService } from '@/modules/user/user.service';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MockMetadata, ModuleMocker } from 'jest-mock';
import { Model } from 'mongoose';

const moduleMocker = new ModuleMocker(global);

type MockModel = {
  find: jest.Mock;
  findOne: jest.Mock;
  create: jest.Mock;
} & jest.Mock;

const mockQuery = {
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  exec: jest.fn(),
};

const saveMock = jest.fn();

const orderModelMock = jest.fn().mockImplementation((dto) => ({
  ...dto,
  _id: 'order-id',
  save: saveMock,
}));

const mockOrderModel: MockModel = jest.fn() as any;
mockOrderModel.find = jest.fn().mockReturnValue(mockQuery);
mockOrderModel.findOne = jest.fn();
mockOrderModel.create = jest.fn();

describe('OrderService', () => {
  let orderService: OrderService;
  let productService: jest.Mocked<ProductService>;
  let paymentService: jest.Mocked<PaymentService>;
  let userService: jest.Mocked<UserService>;
  let mailService: jest.Mocked<MailService>;
  let orderModel: any;
  beforeEach(async () => {
    const mailServiceMock = {
      notifyUser: jest.fn().mockResolvedValue(undefined),
    };
    const moduleRef = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: MailService,
          useValue: mailServiceMock,
        },
        {
          provide: getModelToken(Order.name),
          useValue: orderModelMock,
        },
      ],
    })
      .useMocker((token) => {
        if (token === getModelToken(Order.name)) {
          return {
            mockOrderModel,
          };
        }

        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(token) as MockMetadata<any, any>;
          return moduleMocker.generateFromMetadata(mockMetadata);
        }
      })
      .compile();

    orderService = moduleRef.get<OrderService>(OrderService);
    orderModel = moduleRef.get<Model<Order>>(getModelToken(Order.name));
    productService = moduleRef.get(ProductService);
    paymentService = moduleRef.get(PaymentService);
  });

  describe('createOrder', () => {
    it('should create a order', async () => {
      const product1 = {
        productId: 'p1',
        quantity: 10,
        weight: 1000,
        owner: 'xuanviet@gmail.com',
        status: 'available',
        coreDetails: {
          currentPrice: 5000,
        },
      };
      const product2 = {
        productId: 'p2',
        quantity: 15,
        weight: 1500,
        owner: 'xuanviet@gmail.com',
        status: 'available',
        coreDetails: {
          currentPrice: 6000,
        },
      };
      const createOrderDto = {
        customerEmail: 'customer@gmail.com',
        name: 'customer',
        phone: '0123546789',
        productManagerEmail: 'xuanviet@gmail.com',
        address: 'viet nam',
        status: 'created',
        fee: {
          total: 150000,
        },
        provinces: 'Hanoi',
        items: [
          { productId: 'p1', quantity: 1 },
          { productId: 'p2', quantity: 1 },
        ],
        method: 'qr',
      };

      productService.getProductById = jest.fn();
      jest.spyOn(productService, 'getProductById').mockImplementation(async (productId: any) => {
        if (productId === 'p1') return product1 as any;
        if (productId === 'p2') return product2 as any;
      });

      saveMock
        .mockResolvedValueOnce({
          _id: 'order-id',
          fee: { total: 110000 },
          save: saveMock,
        })
        .mockResolvedValueOnce({
          _id: 'order-id',
          paymentId: 'payment-id',
        });

      productService.removeStock = jest.fn();
      jest.spyOn(productService, 'removeStock').mockResolvedValue(undefined);

      jest.spyOn(orderService, 'calculateFee').mockResolvedValue({
        total: 110000,
      } as any);

      paymentService.createPayment = jest.fn();
      paymentService.createPayment.mockResolvedValue({
        _id: 'payment-id',
      } as any);

      const result = await orderService.createOrder(createOrderDto as any);
      expect(orderModelMock).toHaveBeenCalledTimes(1);
      expect(saveMock).toHaveBeenCalledTimes(2);
      expect(result.paymentId).toBe('payment-id');
    });
  });
});
