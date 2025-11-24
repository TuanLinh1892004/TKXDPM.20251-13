import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException } from '@nestjs/common';
import { ProductsService } from './products.service';

const TYPES = ['book', 'newspaper', 'cd', 'dvd'];

@Controller('products')
export class ProductsController {
    constructor(
        private readonly productsService: ProductsService
    ) { }

    @Post('category/:type')
    async create(
        @Param('type') type: string,
        @Body() body: any
    ) {
        if (!TYPES.includes(type)) {
            throw new BadRequestException(`invalid product type: ${type}`);
        }

        return this.productsService.create(type, body);
    }

    @Patch(':type/:id')
    async update(
        @Param('type') type: string,
        @Param('id') id: string,
        @Body() body: any,
    ) {
        if (!TYPES.includes(type)) {
            throw new BadRequestException(`invalid product type: ${type}`);
        }

        return this.productsService.update(type, id, body);
    }

    @Delete('id/:id')
    async delete(
        @Param('id') id: string,
    ) {
        return this.productsService.delete(id);
    }

    @Get('id/:id')
    async getById(
        @Param('id') id: string
    ) {
        return this.productsService.getById(id);
    }

    @Get()
    async getAll() {
        return this.productsService.getAll();
    }

    @Get('category/:type')
    async getByCategory(
        @Param('type') type: string
    ) {
        return this.productsService.getByCategory(type);
    }
}