import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { PaymentService } from './payment.service';
import { QR_GATEWAY } from '@/modules/payment/gateways/interfaces/qr.interface';
import { CARD_GATEWAY } from '@/modules/payment/gateways/interfaces/card.interface';
import { PaymentMethod, PaymentStatus } from '@/modules/payment/schemas/payment.schema';

describe('PaymentService', () => {
  let service: PaymentService;

  const mockPaymentDoc = {
    _id: 'payment-id',
    orderId: 'order-1',
    method: 'qr' as PaymentMethod,
    value: 1000,
    data: null,
    save: jest.fn(),
  };

  const mockPaymentModel: any = jest.fn().mockImplementation((dto) => {
    const doc = {
      _id: 'payment-id',
      orderId: dto.orderId,
      method: dto.method,
      value: dto.value,
      data: null,

      save: jest.fn().mockImplementation(function () {
        return Promise.resolve(this); // ⬅️ QUAN TRỌNG
      }),
    };

    return doc;
  });
  mockPaymentModel.findById = jest.fn();
  mockPaymentModel.find = jest.fn();

  const mockQrGateway = {
    createPayment: jest.fn(),
    getStatus: jest.fn(),
  };

  const mockCardGateway = {
    createPayment: jest.fn(),
    getStatus: jest.fn(),
    capturePayment: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        {
          provide: getModelToken('Payment'),
          useValue: mockPaymentModel,
        },
        {
          provide: QR_GATEWAY,
          useValue: mockQrGateway,
        },
        {
          provide: CARD_GATEWAY,
          useValue: mockCardGateway,
        },
      ],
    }).compile();

    service = module.get(PaymentService);
  });

  afterEach(() => {
    mockQrGateway.createPayment.mockReset();
    mockQrGateway.getStatus.mockReset();
    mockCardGateway.createPayment.mockReset();
    mockCardGateway.getStatus.mockReset();
    mockCardGateway.capturePayment.mockReset();
  });

  describe('createPayment', () => {
    it('should create QR payment successfully', async () => {
      const dto = {
        orderId: 'order-1',
        method: 'qr',
        value: 1000,
        description: 'test',
      };

      mockQrGateway.createPayment.mockResolvedValue({
        qrCode: 'qr',
        checkoutUrl: 'url',
      });

      const result = await service.createPayment(dto as any);

      expect(mockQrGateway.createPayment).toHaveBeenCalled();
      expect(result.data).toBeDefined();
    });

    it('should create CARD payment successfully', async () => {
      const dto = {
        orderId: 'order-1',
        method: 'card',
        value: 2000,
        description: 'card payment',
      };

      mockCardGateway.createPayment.mockResolvedValue({
        selfGet: { url: 'self' },
        approve: { url: 'approve' },
        capture: { url: 'capture' },
      });

      const result = await service.createPayment(dto as any);

      expect(mockCardGateway.createPayment).toHaveBeenCalled();
      expect(result.method).toBe('card');
    });

    it('should throw error if method invalid', async () => {
      await expect(service.createPayment({ method: 'cash' } as any)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getPaymentById', () => {
    it('should return payment', async () => {
      mockPaymentModel.findById.mockResolvedValue(mockPaymentDoc);

      const result = await service.getPaymentById('id');

      expect(result).toEqual(mockPaymentDoc);
    });

    it('should throw if payment not found', async () => {
      mockPaymentModel.findById.mockResolvedValue(null);

      await expect(service.getPaymentById('id')).rejects.toThrow(BadRequestException);
    });
  });

  describe('checkPayment', () => {
    it('should check QR payment', async () => {
      mockPaymentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPaymentDoc),
      });

      mockQrGateway.getStatus.mockResolvedValue('succeeded');

      const result = await service.checkPayment('id');

      expect(result).toBe('succeeded');
    });

    it('should check CARD payment', async () => {
      const cardPayment = {
        ...mockPaymentDoc,
        method: 'card',
        data: {
          selfGet: { url: 'url' },
          capture: { url: 'cap' },
        },
      };

      mockPaymentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(cardPayment),
      });

      mockCardGateway.getStatus.mockResolvedValue('pending');

      const result = await service.checkPayment('id');

      expect(result).toBe('pending');
    });

    it('should throw if card data invalid', async () => {
      mockPaymentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ...mockPaymentDoc,
          method: 'card',
          data: {},
        }),
      });

      await expect(service.checkPayment('id')).rejects.toThrow(BadRequestException);
    });
  });

  describe('pay', () => {
    it('should capture CARD payment', async () => {
      const cardPayment = {
        ...mockPaymentDoc,
        method: 'card',
        data: {
          selfGet: { url: 'url' },
          capture: { url: 'cap' },
        },
      };

      mockPaymentModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(cardPayment),
      });

      mockCardGateway.capturePayment.mockResolvedValue('succeeded');

      const result = await service.pay('id');

      expect(mockCardGateway.capturePayment).toHaveBeenCalled();
      expect(result).toBe('succeeded');
    });
  });
});
