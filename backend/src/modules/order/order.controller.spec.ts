import { OrderController } from '@/modules/order/order.controller';
import { OrderService } from '@/modules/order/order.service';
import { Test } from '@nestjs/testing';
import { ModuleMocker, MockMetadata } from 'jest-mock';

const moduleMocker = new ModuleMocker(global);
describe('OrderController', () => {
  let orderController: OrderController;
  let orderService: jest.Mocked<OrderService>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
    })
      .useMocker((token) => {
        if (token === OrderService) {
          return {
            getProvinces: jest.fn(),
            getVAT: jest.fn(),
            getOrderExpiresTime: jest.fn(),
            createOrder: jest.fn(),
            calculateFee: jest.fn(),
            payOrder: jest.fn(),
            getOrders: jest.fn(),
            getOrdersByProductManager: jest.fn(),
            getOrderById: jest.fn(),
            getOrdersByCustomer: jest.fn(),
          };
        }

        if (typeof token === 'function') {
          const mockMetadata = moduleMocker.getMetadata(token) as MockMetadata<any, any>;
          const Mock = moduleMocker.generateFromMetadata(mockMetadata) as ObjectConstructor;
          return new Mock();
        }
      })
      .compile();

    orderController = moduleRef.get(OrderController);
    orderService = moduleRef.get(OrderService);
  });

  describe('getProvinces', () => {
    it('should return an array of provinces', async () => {
      const provinces = [
        'Hanoi',
        'Ho Chi Minh City',
        'Hung Yen',
        'Ninh Binh',
        'Ha Nam',
        'Thanh Hoa',
        'Thua Thien Hue',
      ];
      jest.spyOn(orderService, 'getProvinces').mockResolvedValue(provinces as never);
      const result = await orderController.getProvinces();
      expect(orderService.getProvinces).toHaveBeenCalledTimes(1);
      expect(result).toEqual(provinces);
    });
  });

  describe('getVAT', () => {
    it('should return Vat value', async () => {
      const mockVatValue = 0.1;
      jest.spyOn(orderService, 'getVAT').mockResolvedValue(mockVatValue as never);
      const result = await orderController.getVAT();
      expect(orderService.getVAT).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockVatValue);
    });
  });

  describe('getOrderExpiresTime', () => {
    it('should return order expired time value', async () => {
      const OrderExpiresTime = 600;
      jest.spyOn(orderService, 'getOrderExpiresTime').mockResolvedValue(OrderExpiresTime as never);
      const result = await orderController.getOrderExpiresTime();
      expect(orderService.getOrderExpiresTime).toHaveBeenCalledTimes(1);
      expect(result).toEqual(OrderExpiresTime);
    });
  });

  describe('calculateFee', () => {
    it('should calculate fee', async () => {
      const mockResult = {
        excludeVAT: 100000,
        includeVAT: 110000,
        shippingFee: 0,
        total: 110000,
      };
      const CalculateFeeDto = {
        province: 'Hanoi',
        items: [
          { productId: 'p1', quantity: 1 },
          { productId: 'p2', quantity: 1 },
        ],
      };
      jest.spyOn(orderService, 'calculateFee').mockResolvedValue(mockResult as any);

      const result = await orderController.calculateFee(CalculateFeeDto);
      expect(orderService.calculateFee).toHaveBeenCalledWith(CalculateFeeDto);
      expect(result).toEqual(mockResult);
    });
  });
  describe('createOrder', () => {
    it('should create an order', async () => {
      const mockResult = {
        _id: 'order-id',
        customerEmail: 'customer@test.com',
        name: 'customer',
        phone: '0123546789',
        productManagerEmail: 'manager@test.com',
        status: 'created',
        fee: {
          total: 150000,
        },
        provinces: 'Hanoi',
        items: [
          { productId: 'p1', quantity: 1 },
          { productId: 'p2', quantity: 1 },
        ],
        expires: 50000,
      };

      const createOrderDto = {
        customerEmail: 'customer@test.com',
        name: 'customer',
        phone: '0123546789',
        productManagerEmail: 'manager@test.com',
        status: 'created',
        fee: {
          total: 150000,
        },
        provinces: 'Hanoi',
        items: [
          { productId: 'p1', quantity: 1 },
          { productId: 'p2', quantity: 1 },
        ],
        expires: 50000,
        method: 'qr'
      };
      jest.spyOn(orderService, 'createOrder').mockResolvedValue(mockResult as never);
      const result = await orderController.createOrder(createOrderDto);
      expect(orderService.createOrder).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResult);
    });
  });
});
