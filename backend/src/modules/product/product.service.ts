import { Model, ObjectId } from 'mongoose';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, Category, ProductDocument } from './schemas/product.schema';
import { Book, BookDocument } from './schemas/product/book.schema';
import { Newspaper, NewspaperDocument } from './schemas/product/newspaper.schema';
import { CD, CDDocument } from './schemas/product/cd.schema';
import { DVD, DVDDocument } from './schemas/product/dvd.schema';
import { UserService } from '../user/user.service';
import { Manager, MAX_PRODUCTS_DELETEABLE_PER_DAY, MAX_PRODUCTS_DELETEABLE_PER_BATCH, ManagerDocument } from './schemas/manager.schema';
import { JwtPayload } from '../auth/strategies/jwt.strategy';
import { ManagerStockDto, StockDto } from './dto/change-stock.dto';
import { SetStatusDto } from './dto/set-status.dto';
import { CloudService } from '../cloud/cloud.service';
import { GetByIdsDto } from './dto/get-by-ids';

const MAX_LIMIT_PRODUCTS: number = 10000000;

@Injectable()
export class ProductService {
    constructor(
        private readonly userService: UserService,
        private readonly cloudService: CloudService ,
        @InjectModel(Manager.name) private managerModel: Model<Manager>,
        @InjectModel(Product.name) private productModel: Model<ProductDocument>,
        @InjectModel(Book.name) private bookModel: Model<BookDocument>,
        @InjectModel(Newspaper.name) private newspaperModel: Model<NewspaperDocument>,
        @InjectModel(CD.name) private cdModel: Model<CDDocument>,
        @InjectModel(DVD.name) private dvdModel: Model<DVDDocument>,
    ) { }

    /*
    ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
    COUPLING:
    Mức độ 1: Common Coupling (tệ)
    Với lớp nào: UserService, CloudService
    Lý do: ProductService phụ thuộc vào UserService (getProductManagerByEmail) và 
           CloudService (uploadImage, deleteImage). Ngoài ra còn inject 6 Mongoose models 
           (Manager, Book, Newspaper, CD, DVD, Product). Tổng cộng 8 dependencies!

    Mức độ 2: Data Coupling (thấp)
    Với lớp nào: OrderService (qua removeStock/addStock methods)
    Lý do: OrderService gọi ProductService.removeStock() và addStock() để cập nhật 
           stock khi order được paid/cancelled. Coupling này ở mức thấp vì chỉ truyền 
           objectId và quantity DTO.

    COHESION:
    Mức độ: Low Cohesion (tệ)
    Giữa các thành phần: Các method được chia thành 3 nhóm khác nhau:
           
           Nhóm 1 - Product CRUD:
           createProduct, getProductsByCategory, getProductsByOwner, getProducts, 
           getProductsByIds, getProductById, updateProduct, getProductsWithAdditional, 
           getRandomProducts
           
           Nhóm 2 - Product Status/Stock Management:
           setStatus, productManagerAddStock, addStock, removeStock
           
           Nhóm 3 - Manager/Deletion Management:
           getAndValidateManager, getManagerByEmail, deleteProducts
           
           Nhóm 4 - Image Management:
           changeImage
           
    Lý do: ProductService kết hợp quá nhiều trách vụ:
           - Quản lý product lifecycle (CRUD)
           - Quản lý stock inventory
           - Quản lý manager history tracking
           - Quản lý product images
           - Quản lý deletion quotas hàng ngày
           Nên được tách thành: ProductService, InventoryService, ImageService, ManagerService
    */

    private get model() {
        return {
            0: this.bookModel,
            1: this.newspaperModel,
            2: this.cdModel,
            3: this.dvdModel
        };
    }

    private get today(): Date {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    }

    private validatePrice(origin?: number, current?: number) {
        if (origin && current && (current < origin * 0.3 || current > origin * 1.5)) throw new BadRequestException(`CurrentPrice should >= 0.3 originValue and <= 1.5 originValue`);
    }

    // get manager
    private async getAndValidateManager(email: string): Promise<Manager> {
        const productManager = await this.userService.getProductManagerByEmail(email);

        const manager = await this.managerModel.findOne({ email: email });
        if (!manager) {
            const newManager = await (new this.managerModel({
                email: email,
                date: this.today,
                deleted: 0
            })).save();
            return newManager;
        }
        else if (manager.date.getTime() != this.today.getTime()) {
            manager.date = this.today;
            manager.deleted = 0;
            const updatedManager = await manager.save();
            return updatedManager;
        }

        return manager;
    }

    getCategories(): string[] {
        return Object.keys(Category).filter(key => isNaN(Number(key)));
    }

    getMaxProductsDeleteable(): Object {
        return {
            batch: MAX_PRODUCTS_DELETEABLE_PER_BATCH,
            day: MAX_PRODUCTS_DELETEABLE_PER_DAY
        }
    }

    async getManagerByEmail(email: string): Promise<Manager> {
        const manager = await this.managerModel.findOne({ email: email }).exec();
        if (!manager) throw new BadRequestException("Manager email not found");
        return manager;
    }

    // create produdtc base on category
    async createProduct(reqUser: JwtPayload, type: number, dto: any): Promise<any> {
        const model = this.model[type];
        if (!model) throw new BadRequestException(`Invalid product type`);

        const manager = await this.getAndValidateManager(reqUser.email);

        dto.coreDetails.currentPrice = dto.coreDetails.originalValue;

        const newProduct = await (new model({
            ...dto,
            category: type,
            owner: manager.email,
        })).save();

        manager.history.push({
            action: "addition",
            date: new Date(),
            productIds: [newProduct._id],
            description: `created product ${newProduct._id}`
        });
        await manager.save();

        return newProduct;
    }

    async getProductsByCategory(type: number, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.model[type].find().sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getProductsByOwner(email: string, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.productModel.find({ owner: email }).sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getProducts(skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.productModel.find().sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getProductsByIds(dto: GetByIdsDto): Promise<any[]> {
        const products = await this.productModel.find({ _id: { $in: dto.ids } }).exec();
        return dto.ids.map(id => products.find(p => p._id.toString() === id.toString()) || undefined);
    }

    async getProductById(id: ObjectId): Promise<any> {
        const product = await this.productModel.findById(id).exec();
        if (!product) throw new BadRequestException("Product not found");
        return product;
    }

    async updateProduct(reqUser: JwtPayload, id: ObjectId, dto: any): Promise<any> {
        const [manager, product] = await Promise.all([
            this.getAndValidateManager(reqUser.email),
            this.getProductById(id)
        ])

        if (manager.email != product.owner) throw new BadRequestException("Caller doesn't have permission");

        const { coreDetails } = dto;
        if (coreDetails && coreDetails.currentPrice) this.validatePrice(product.coreDetails.originalValue, coreDetails.currentPrice);

        const beforeUpdate = product.toObject();

        for (const key in dto) {
            if (dto[key] !== undefined) product[key] = dto[key];
        }

        product.category = beforeUpdate.category;
        product.owner = beforeUpdate.owner;
        product.coreDetails.originalValue = beforeUpdate.coreDetails.originalValue;

        const updatedProduct = await product.save();

        manager.history.push({
            action: "editing",
            date: new Date(),
            productIds: [updatedProduct._id],
            description: `updated product ${updatedProduct._id}`
        });
        await manager.save();

        return updatedProduct;
    }

    async setStatus(reqUser: JwtPayload, id: ObjectId, dto: SetStatusDto): Promise<any> {
        const [manager, product] = await Promise.all([
            this.getAndValidateManager(reqUser.email),
            this.getProductById(id)
        ])

        if (manager.email != product.owner) throw new BadRequestException("Caller doesn't have permission");

        product.status = dto.status;

        const updatedProduct = await product.save();

        manager.history.push({
            action: "editing",
            date: new Date(),
            productIds: [updatedProduct._id],
            description: `updated product ${updatedProduct._id}, status: ${updatedProduct.status}`
        });
        await manager.save();

        return updatedProduct;
    }

    // add stock, can add negative number
    async productManagerAddStock(reqUser: JwtPayload, id: ObjectId, dto: ManagerStockDto): Promise<any> {
        const [manager, product] = await Promise.all([
            this.getAndValidateManager(reqUser.email),
            this.getProductById(id)
        ])

        if (manager.email != product.owner) throw new BadRequestException("Caller doesn't have permission");

        product.quantity += dto.quantity;
        if (product.quantity < 0) throw new BadRequestException("New quantity should not < 0")

        const updatedProduct = await product.save();

        manager.history.push({
            action: "editing",
            date: new Date(),
            productIds: [updatedProduct._id],
            description: `updated product ${updatedProduct._id}, quantity: ${updatedProduct.quantity}`
        });
        await manager.save();

        return updatedProduct;
    }

    // add stock, only positive quantity
    async addStock(id: ObjectId, dto: StockDto): Promise<any> {
        const product = await this.getProductById(id);

        if (dto.quantity < 1) throw new Error("Quantity not valid");
        product.quantity += dto.quantity;

        const updatedProduct = await product.save();

        return updatedProduct;
    }

    // remove stock, only positive quantity
    async removeStock(id: ObjectId, dto: StockDto): Promise<any> {
        const product = await this.getProductById(id);

        if (dto.quantity < 1 || product.quantity < dto.quantity) throw new Error("Quantity not valid");
        product.quantity -= dto.quantity;

        const updatedProduct = await product.save();

        return updatedProduct;
    }

    // delete if product has 0 quantity
    async deleteProducts(reqUser: JwtPayload, dto: any): Promise<any> {
        if (dto.ids.length > MAX_PRODUCTS_DELETEABLE_PER_BATCH) throw new BadRequestException(`Cannot delete more than ${MAX_PRODUCTS_DELETEABLE_PER_BATCH} products per batch`);

        const manager = await this.getAndValidateManager(reqUser.email);
        if (manager.deleted + dto.ids.length > MAX_PRODUCTS_DELETEABLE_PER_DAY) throw new BadRequestException(`Cannot delete more than ${MAX_PRODUCTS_DELETEABLE_PER_DAY} per day`);
        if (new Set(dto.ids).size != dto.ids.length) throw new BadRequestException("Product id not unique");

        const products = await this.getProductsByIds({ids: dto.ids});

        for (let i = 0; i < dto.ids.length; i++) {
            if (!products[i]) throw new BadRequestException(`Product ${dto.ids[i]} not found`);
            if (products[i].quantity != 0) throw new BadRequestException(`Product ${products[i].coreDetails.title} not empty`);
            if (products[i].owner != manager.email) throw new BadRequestException(`Product ${products[i].coreDetails.title} not owned by caller`)
        }
        
        for (let i = 0; i < dto.ids.length; i++) {
            try {
                if (products[i].image && products[i].image.id) await this.cloudService.deleteImage(products[i].image.id);
            } catch { }
            await this.productModel.findByIdAndDelete(dto.ids[i]);
        }

        manager.deleted += dto.ids.length;
        manager.history.push({
            action: "deletion",
            productIds: dto.ids,
            date: new Date(),
            description: `deleted products ${JSON.stringify(dto.ids)}`
        });
        await manager.save();

        return `Products deleted`;
    }

    async getProductsWithAdditional(type: number, title?: any, min?: any, max?: any, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        if (title === undefined) title = "";
        if (min !== undefined) min = Number(min);
        if (max !== undefined) max = Number(max);
        skip = Number(skip);
        limit = Number(limit);
        const model = (type < 0) ? this.productModel : this.model[type];
        const filter: any = {};
        filter['coreDetails.title'] = { $regex: title, $options: 'i' };
        if (min !== undefined || max !== undefined) {
            filter['coreDetails.currentPrice'] = {};
            if (min !== undefined) filter['coreDetails.currentPrice'].$gte = min;
            if (max !== undefined) filter['coreDetails.currentPrice'].$lte = max;
        }

        return model.find(filter).sort({ _id: -1 }).skip(skip).limit(limit).exec();
    }

    async getRandomProducts(type: number, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        limit = Number(limit);
        const model = (type < 0) ? this.productModel : this.model[type];
        return model.aggregate([{ $sample: { size: limit } }])
    }

    // set product image
    async changeImage(reqUser: JwtPayload, id: ObjectId, image: Express.Multer.File) {
        const [manager, product] = await Promise.all([
            this.getAndValidateManager(reqUser.email),
            this.getProductById(id)
        ])

        try {
            if (product.image && product.image.id) await this.cloudService.deleteImage(product.image.id);
        } catch { }

        const updatedImage = await this.cloudService.uploadImage(image, 'images');
        product.image = { url: updatedImage.url, id: updatedImage.id };
        const updatedProduct = await product.save();

        manager.history.push({
            action: "editing",
            date: new Date(),
            productIds: [updatedProduct._id],
            description: `updated product ${updatedProduct._id}, image: ${JSON.stringify(updatedProduct.image)}`
        });
        
        await manager.save();

        return updatedProduct;
    }
}