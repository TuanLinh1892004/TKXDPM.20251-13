import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { ProductController } from '@/modules/product/product.controller';
import { ProductService } from '@/modules/product/product.service';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';

describe('ProductController', () => {
  let controller: ProductController;
  let service: ProductService;

  const mockProductService = {
    getCategories: jest.fn(),
    getMaxProductsDeleteable: jest.fn(),
    getManagerByEmail: jest.fn(),
    createProduct: jest.fn(),
    getProductsByCategory: jest.fn(),
    getProductsByOwner: jest.fn(),
    getProducts: jest.fn(),
    getProductById: jest.fn(),
    updateProduct: jest.fn(),
    setStatus: jest.fn(),
    productManagerAddStock: jest.fn(),
    deleteProducts: jest.fn(),
    getProductsByTitle: jest.fn(),
    getProductsFilterByPrice: jest.fn(),
    changeImange: jest.fn(),
  };

  // Mock JwtAuthGuard
  const mockJwtAuthGuard = {
    canActivate: (context: ExecutionContext) => {
      const req = context.switchToHttp().getRequest();
      req.user = { email: 'test@gmail.com' };
      return true;
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: mockProductService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<ProductController>(ProductController);
    service = module.get<ProductService>(ProductService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getCategories', async () => {
    mockProductService.getCategories.mockReturnValue(['Book', 'CD']);

    const result = controller.getCategories();

    expect(result).toEqual(['Book', 'CD']);
    expect(service.getCategories).toHaveBeenCalled();
  });

  it('getMaxProductsDeleteable', async () => {
    mockProductService.getMaxProductsDeleteable.mockReturnValue({ batch: 5, day: 10 });

    const result = controller.getMaxProductsDeleteable();

    expect(result).toEqual({ batch: 5, day: 10 });
    expect(service.getMaxProductsDeleteable).toHaveBeenCalled();
  });

  it('getManagerByEmail', async () => {
    const manager = { email: 'manager@gmail.com' };
    mockProductService.getManagerByEmail.mockResolvedValue(manager);

    const result = await controller.getManagerByEmail('manager@gmail.com');

    expect(result).toEqual(manager);
    expect(service.getManagerByEmail).toHaveBeenCalledWith('manager@gmail.com');
  });

  it('getProductsByCategory', async () => {
    mockProductService.getProductsByCategory.mockResolvedValue([]);

    const result = await controller.getProductsByCategory(1, 0, 10);

    expect(result).toEqual([]);
    expect(service.getProductsByCategory).toHaveBeenCalledWith(1, 0, 10);
  });

  it('getProducts', async () => {
    mockProductService.getProducts.mockResolvedValue([]);

    const result = await controller.getProducts(0, 5);

    expect(result).toEqual([]);
    expect(service.getProducts).toHaveBeenCalledWith(0, 5);
  });

  it('getProductById', async () => {
    const product = { _id: '123' };
    mockProductService.getProductById.mockResolvedValue(product);

    const result = await controller.getProductById('123');

    expect(result).toEqual(product);
    expect(service.getProductById).toHaveBeenCalledWith('123');
  });

  it('createProduct', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const body = { name: 'Book' };
    mockProductService.createProduct.mockResolvedValue({ id: 1 });

    const result = await controller.createProduct(req, 0, body);

    expect(result).toEqual({ id: 1 });
    expect(service.createProduct).toHaveBeenCalledWith(req.user, 0, body);
  });

  it('updateProduct', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const body = { title: 'New title' };

    mockProductService.updateProduct.mockResolvedValue({});

    await controller.updateProduct(req, '123', body);

    expect(service.updateProduct).toHaveBeenCalledWith(req.user, '123', body);
  });

  it('setStatus', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const body = { status: 'ACTIVE' };

    mockProductService.setStatus.mockResolvedValue({});

    await controller.setStatus(req, '123', body);

    expect(service.setStatus).toHaveBeenCalledWith(req.user, '123', body);
  });

  it('productManagerAddStock', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const body = { quantity: 10 };

    mockProductService.productManagerAddStock.mockResolvedValue({});

    await controller.productManagerAddStock(req, '123', body);

    expect(service.productManagerAddStock).toHaveBeenCalledWith(req.user, '123', body);
  });

  it('deleteProducts', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const body = { ids: ['1', '2'] };

    mockProductService.deleteProducts.mockResolvedValue('Products deleted');

    const result = await controller.deleteProducts(req, body);

    expect(result).toBe('Products deleted');
    expect(service.deleteProducts).toHaveBeenCalledWith(req.user, body);
  });

  it('changeImage', async () => {
    const req = { user: { email: 'test@gmail.com' } };
    const image = { originalname: 'test.png' } as Express.Multer.File;

    mockProductService.changeImange.mockResolvedValue({});

    await controller.changeImange(req, '123', image);

    expect(service.changeImange).toHaveBeenCalledWith(req.user, '123', image);
  });
});
