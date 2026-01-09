import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BadRequestException } from '@nestjs/common';
import { ProductService } from '@/modules/product/product.service';
import { Category } from '@/modules/product/schemas/product.schema';
import { UserService } from '@/modules/user/user.service';
import { CloudService } from '@/modules/cloud/cloud.service';

describe('ProductService', () => {
  let service: ProductService;

  const mockUser = { email: 'manager@test.com' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const mockManager = {
    email: 'manager@test.com',
    date: today,
    deleted: 0,
    history: [],
    save: jest.fn().mockResolvedValue(this),
  };

  const mockProduct = {
    _id: 'product-id',
    owner: mockUser.email,
    quantity: 0,
    category: 0,
    status: 'available',
    image: { id: 'old-img' },
    save: jest.fn(),
    toObject: jest.fn().mockReturnValue({
      category: 0,
      quantity: 0,
      status: 'available',
      owner: mockUser.email,
    }),
  };


  const userServiceMock = {
    getProductManagerByEmail: jest.fn().mockResolvedValue(mockUser),
  };

  const cloudServiceMock = {
    uploadImage: jest.fn().mockResolvedValue({
      url: 'new-url',
      id: 'new-id',
    }),
    deleteImage: jest.fn(),
  };

  const managerModelMock = {
    findOne: jest.fn(() => ({
      exec: jest.fn().mockResolvedValue(mockManager),
    })),
  };

  const productModelMock = {
    findById: jest.fn(() => ({
      exec: jest.fn().mockResolvedValue(mockProduct),
    })),
    find: jest.fn(() => ({
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    })),
    findByIdAndDelete: jest.fn(),
  };

  const bookModelMock = jest.fn().mockImplementation(() => ({
    save: jest.fn().mockResolvedValue(mockProduct),
  }));

  beforeEach(async () => {
    mockProduct.owner = mockUser.email;
    mockProduct.save = jest.fn().mockResolvedValue(mockProduct);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: UserService, useValue: userServiceMock },
        { provide: CloudService, useValue: cloudServiceMock },
        { provide: getModelToken('Manager'), useValue: managerModelMock },
        { provide: getModelToken('Product'), useValue: productModelMock },
        { provide: getModelToken('Book'), useValue: bookModelMock },
        { provide: getModelToken('Newspaper'), useValue: {} },
        { provide: getModelToken('CD'), useValue: {} },
        { provide: getModelToken('DVD'), useValue: {} },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);

    jest.spyOn(service as any, 'getAndValidateManager').mockResolvedValue(mockManager as any);
  });

  afterEach(() => jest.clearAllMocks());
  it('should create product successfully', async () => {
    jest.spyOn(service as any, 'getAndValidateManager').mockResolvedValue(mockManager as any);

    const result = await service.createProduct(mockUser as any, 0, {
      coreDetails: { originalValue: 100, currentPrice: 120 },
    });

    expect(result).toBeDefined();
  });

  it('should throw error if invalid product type', async () => {
    await expect(service.createProduct(mockUser as any, 99, {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should return product by id', async () => {
    const result = await service.getProductById('product-id' as any);
    expect(result).toEqual(mockProduct);
  });

  it('should throw if product not found', async () => {
    productModelMock.findById.mockReturnValueOnce({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.getProductById('wrong-id' as any)).rejects.toThrow(BadRequestException);
  });

  it('should update product', async () => {
    const dto = { description: 'updated' };
    const result = await service.updateProduct(mockUser as any, 'product-id' as any, dto);

    expect(result).toBeDefined();
    expect(mockProduct.save).toHaveBeenCalled();
  });

  it('should throw if not owner', async () => {
    mockProduct.owner = 'another@email.com';

    await expect(service.updateProduct(mockUser as any, 'product-id' as any, {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should add stock', async () => {
    const result = await service.productManagerAddStock(mockUser as any, 'product-id' as any, {
      quantity: 5,
    });

    expect(mockProduct.save).toHaveBeenCalled();
    expect(result).toBeDefined();
  });

  it('should change product image', async () => {
    const file = { buffer: Buffer.from('test') } as any;

    const result = await service.changeImange(mockUser as any, 'product-id' as any, file);

    expect(cloudServiceMock.uploadImage).toHaveBeenCalled();
    expect(result.image.id).toBe('new-id');
  });
});
