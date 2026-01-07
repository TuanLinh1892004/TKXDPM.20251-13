import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { PaymentController } from '@/modules/payment/payment.controller';
import { PaymentService } from '@/modules/payment/payment.service';

describe('PaymentController', () => {
  let controller: PaymentController;
  let service: PaymentService;

  const mockPaymentService = {
    getPaymentById: jest.fn(),
    getPayments: jest.fn(),
    checkPayment: jest.fn(),
    pay: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        {
          provide: PaymentService,
          useValue: mockPaymentService,
        },
      ],
    }).compile();

    controller = module.get<PaymentController>(PaymentController);
    service = module.get<PaymentService>(PaymentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getPaymentById', () => {
    it('should return payment by id', async () => {
      const payment = { id: '1', method: 'qr' };

      mockPaymentService.getPaymentById.mockResolvedValue(payment);

      const result = await controller.getPaymentById('1');

      expect(service.getPaymentById).toHaveBeenCalledWith('1');
      expect(result).toEqual(payment);
    });

    it('should throw error if service throws', async () => {
      mockPaymentService.getPaymentById.mockRejectedValue(
        new BadRequestException(),
      );

      await expect(controller.getPaymentById('1')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getPayments', () => {
    it('should return list of payments', async () => {
      const payments = [{ id: '1' }, { id: '2' }];

      mockPaymentService.getPayments.mockResolvedValue(payments);

      const result = await controller.getPayments(0, 10);

      expect(service.getPayments).toHaveBeenCalledWith(0, 10);
      expect(result).toEqual(payments);
    });

    it('should work without skip & limit', async () => {
      mockPaymentService.getPayments.mockResolvedValue([]);

      const result = await controller.getPayments();

      expect(service.getPayments).toHaveBeenCalledWith(undefined, undefined);
      expect(result).toEqual([]);
    });
  });

  describe('checkPayment', () => {
    it('should check payment status', async () => {
      mockPaymentService.checkPayment.mockResolvedValue('succeeded');

      const result = await controller.checkPayment('1');

      expect(service.checkPayment).toHaveBeenCalledWith('1');
      expect(result).toBe('succeeded');
    });
  });

  describe('pay', () => {
    it('should pay payment', async () => {
      mockPaymentService.pay.mockResolvedValue('succeeded');

      const result = await controller.pay('1');

      expect(service.pay).toHaveBeenCalledWith('1');
      expect(result).toBe('succeeded');
    });
  });
});
