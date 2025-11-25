import { Model } from 'mongoose';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Category, categories } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectModel(Category.name) private categoryModel: Model<Category>
    ) {}

    async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
        if (!createCategoryDto.category || !categories.includes(createCategoryDto.category)) {
            throw new BadRequestException("invalid category");
        }
        const createdCategory = new this.categoryModel(createCategoryDto);
        return createdCategory.save();
    }

    async getAll(): Promise<Category[]> {
        return this.categoryModel.find().exec();
    }
}