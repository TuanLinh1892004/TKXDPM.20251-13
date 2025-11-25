import { Model } from 'mongoose';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product } from './schemas/product.schema';
import { Book } from './schemas/book.schema';
import { Newspaper } from './schemas/newspaper.schema';
import { CD } from './schemas/cd.schema';
import { DVD } from './schemas/dvd.schema';
import { Category } from '../categories/schemas/category.schema';

@Injectable()
export class ProductsService {

    constructor(
        @InjectModel(Product.name) private productModel: Model<Product>,
        @InjectModel(Book.name) private bookModel: Model<Book>,
        @InjectModel(Newspaper.name) private newspaperModel: Model<Newspaper>,
        @InjectModel(CD.name) private cdModel: Model<CD>,
        @InjectModel(DVD.name) private dvdModel: Model<DVD>,
        @InjectModel(Category.name) private categoryModel: Model<Category>
    ) {}

    private get modelMap() {
        return {
            book: this.bookModel,
            newspaper: this.newspaperModel,
            cd: this.cdModel,
            dvd: this.dvdModel
        }
    }

    private validatePrice(origin: number, current: number) {
        if (current < origin * 0.3 || current > origin * 1.5) {
            throw new BadRequestException(`currentPrice not valid`);
        }
    }

    async create(type: string, dto: any) {
        const model = this.modelMap[type];
        if (!model) throw new BadRequestException(`invalid product type: ${type}`);

        const { originPrice, currentPrice } = dto;
        this.validatePrice(originPrice, currentPrice);

        const category = await this.categoryModel.findOne({ category: type });
        if (!category) throw new BadRequestException(`invalid product type: ${type}`);

        const item = new model({ ...dto, categoryId: category._id });

        return item.save();
    }

    async update(type: string, id: string, dto: any) {
        const model = this.modelMap[type];
        if (!model) throw new BadRequestException(`invalid product type: ${type}`);

        const item = await model.findById(id);
        if (!item) throw new BadRequestException(`product not found`);

        if (dto.currentPrice !== undefined) this.validatePrice(item.originPrice, dto.currentPrice);

        Object.assign(item, dto);

        return item.save();
    }

    async delete(id: string) {
        const item = await this.productModel.findById(id);
        if (!item) throw new BadRequestException(`product not found`);

        await this.productModel.deleteOne({ _id: id });
        return { message: `${id} deleted`, id };
    }

    async getById(id: string) {
        const item = await this.productModel.findById(id).exec();
        if (!item) throw new BadRequestException('product not found');
        return item;
    }

    async getAll() {
        return this.productModel.find().exec();
    }

    async getByCategory(type: string) {
        const model = this.modelMap[type];
        if (!model) throw new BadRequestException(`invalid product type: ${type}`);
        return model.find().exec();
    }
}