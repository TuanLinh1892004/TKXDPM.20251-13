import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { imageMulterConfig } from '@/modules/cloud/configs/image.config';
import { ProductService } from '@/modules/product/product.service';
import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('product')
export class ProductController {
    constructor(
        private readonly productService: ProductService
    ) { }

    @Get('/categories')
    getCategories() {
        return this.productService.getCategories();
    }

    @Get('/products-deleteable')
    getMaxProductsDeleteable() {
        return this.productService.getMaxProductsDeleteable();
    }

    @Get('/manager/:email')
    getManagerByEmail(@Param('email') email: string) {
        return this.productService.getManagerByEmail(email);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/create-product/:type')
    createProduct(@Req() req: any, @Param('type') type: number, @Body() body: any) {
        return this.productService.createProduct(req.user, type, body);
    }

    @Get('/category/:type')
    getProductsByCategory(@Param('type') type: number, @Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.productService.getProductsByCategory(type, skip, limit);
    }

    @Get('/owner/:email')
    getProductsByOwner(@Param('email') email: string, @Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.productService.getProductsByOwner(email, skip, limit);
    }

    @Get('/products')
    getProducts(@Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.productService.getProducts(skip, limit);
    }

    @Post('/ids')
    getProductsByIds(@Body() body: any) {
        return this.productService.getProductsByIds(body);
    }

    @Get('/product/:id')
    getProductById(@Param('id') id: any) {
        return this.productService.getProductById(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/update-product/:id')
    updateProduct(@Req() req: any, @Param('id') id: any, @Body() body: any) {
        return this.productService.updateProduct(req.user, id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/set-status/:id')
    setStatus(@Req() req: any, @Param('id') id: any, @Body() body: any) {
        return this.productService.setStatus(req.user, id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/add-stock/:id')
    productManagerAddStock(@Req() req: any, @Param('id') id: any, @Body() body: any) {
        return this.productService.productManagerAddStock(req.user, id, body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('/delete-product')
    deleteProducts(@Req() req: any, @Body() body: any) {
        return this.productService.deleteProducts(req.user, body);
    }

    @Get('/additional/:type/')
    getProductsWithAdditional(@Param('type') type: number, @Query('title') title?: any, @Query('min') min?: any, @Query('max') max?: any, @Query('skip') skip?: any, @Query('limit') limit?: any) {
        return this.productService.getProductsWithAdditional(type, title, min, max, skip, limit);
    }

    @Get('/random/:type/')
    getRandomProducts(@Param('type') type: number, @Query('limit') limit?: any) {
        return this.productService.getRandomProducts(type, limit)
    }

    @UseGuards(JwtAuthGuard)
    @Post('/change-image/:id')
    @UseInterceptors(FileInterceptor('image', imageMulterConfig))
    changeImage(@Req() req: any, @Param('id') id: any, @UploadedFile() image: Express.Multer.File) {
        return this.productService.changeImage(req.user, id, image);
    }
}