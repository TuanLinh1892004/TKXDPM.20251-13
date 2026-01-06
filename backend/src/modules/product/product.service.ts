import { Model, ObjectId } from 'mongoose';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserService } from '@/modules/user/user.service';
import { CloudService } from '@/modules/cloud/cloud.service';
import { Manager, MAX_PRODUCTS_DELETEABLE_PER_BATCH, MAX_PRODUCTS_DELETEABLE_PER_DAY } from '@/modules/product/schemas/manager.schema';
import { Category, Product } from '@/modules/product/schemas/product.schema';
import { Book } from '@/modules/product/schemas/product/book.schema';
import { Newspaper } from '@/modules/product/schemas/product/newspaper.schema';
import { CD } from '@/modules/product/schemas/product/cd.schema';
import { DVD } from '@/modules/product/schemas/product/dvd.schema';
import { JwtPayload } from '@/modules/auth/strategies/jwt.strategy';
import { SetStatusDto } from '@/modules/product/dto/set-status.dto';
import { ManagerStockDto, StockDto } from '@/modules/product/dto/change-stock.dto';

const MAX_LIMIT_PRODUCTS: number = 10000000;

@Injectable()
export class ProductService {
    constructor(
        private readonly userService: UserService,
        private readonly cloudService: CloudService ,
        @InjectModel(Manager.name) private managerModel: Model<Manager>,
        @InjectModel(Product.name) private productModel: Model<Product>,
        @InjectModel(Book.name) private bookModel: Model<Book>,
        @InjectModel(Newspaper.name) private newspaperModel: Model<Newspaper>,
        @InjectModel(CD.name) private cdModel: Model<CD>,
        @InjectModel(DVD.name) private dvdModel: Model<DVD>,
    ) { }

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
        if (origin && current && (current < origin * 0.3 || current > origin * 1.5)) throw new BadRequestException(`CurrentPrice not valid`);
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

        const { coreDetails } = dto;
        if (coreDetails && coreDetails.originalValue && coreDetails.currentPrice) this.validatePrice(coreDetails.originalValue, coreDetails.currentPrice);

        const newProduct = await (new model({
            ...dto,
            category: type,
            owner: manager.email,
            quantity: 0,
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
        return this.model[type].find().skip(skip).limit(limit).exec();
    }

    async getProductsByOwner(email: string, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.productModel.find({ owner: email }).skip(skip).limit(limit).exec();
    }

    async getProducts(skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.productModel.find().skip(skip).limit(limit).exec();
    }

    async getProductById(id: ObjectId): Promise<any> {
        const product = await this.productModel.findById(id).exec();
        if (!product) throw new BadRequestException("Product not found");
        return product;
    }

    async updateProduct(reqUser: JwtPayload, id: ObjectId, dto: any): Promise<any> {
        const manager = await this.getAndValidateManager(reqUser.email);
        const product = await this.getProductById(id);

        if (manager.email != product.owner) throw new BadRequestException("Caller doesn't have permission");

        const { coreDetails } = dto;
        if (coreDetails && coreDetails.originalValue && coreDetails.currentPrice) this.validatePrice(coreDetails.originalValue, coreDetails.currentPrice);

        const beforeUpdate = product.toObject();

        for (const key in dto) {
            if (dto[key] !== undefined) product[key] = dto[key];
        }

        product.category = beforeUpdate.category;
        product.quantity = beforeUpdate.quantity;
        product.status = beforeUpdate.status;
        product.owner = beforeUpdate.owner;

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
        const manager = await this.getAndValidateManager(reqUser.email);
        const product = await this.getProductById(id);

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
        const manager = await this.getAndValidateManager(reqUser.email);
        const product = await this.getProductById(id);

        if (manager.email != product.owner) throw new BadRequestException("Caller doesn't have permission");

        product.quantity += dto.quantity;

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

        for (let i = 0; i < dto.ids.length; i++) {
            const product = await this.productModel.findById(dto.ids[i]);
            if (!product) throw new BadRequestException(`Product ${dto.ids[i]} not found`);
            if (product.quantity != 0) throw new BadRequestException(`Product ${dto.ids[i]} not empty`);
            if (product.owner != manager.email) throw new BadRequestException(`Product ${dto.ids[i]} not owned by caller`)
        }

        for (let i = 0; i < dto.ids.length; i++) {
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

    async getProductsByTitle(title: string, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        skip = Number(skip);
        limit = Number(limit);
        return this.productModel.find({
            'coreDetails.title': { $regex: title, $options: 'i' }
        }).skip(skip).limit(limit).exec();
    }

    async getProductsFilterByPrice(min?: any, max?: any, skip: any = 0, limit: any = MAX_LIMIT_PRODUCTS): Promise<any[]> {
        if (min !== undefined) min = Number(min);
        if (max !== undefined) max = Number(max);
        skip = Number(skip);
        limit = Number(limit);

        const filter: any = {};
        if (min !== undefined || max !== undefined) {
            filter['coreDetails.currentPrice'] = {};
            if (min !== undefined) filter['coreDetails.currentPrice'].$gte = min;
            if (max !== undefined) filter['coreDetails.currentPrice'].$lte = max;
        }

        return this.productModel.find(filter).skip(skip).limit(limit).exec();
    }

    // set product image
    async changeImange(reqUser: JwtPayload, id: ObjectId, image: Express.Multer.File) {
        const manager = await this.getAndValidateManager(reqUser.email);
        const product = await this.getProductById(id);

        try {
            await this.cloudService.deleteImage(product.image.id);
        } catch {}
        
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