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

    /*
    ĐÁNH GIÁ THIẾT KẾ MÔ-ĐUN
    COUPLING:
    Mức độ: Stamp Coupling
    Với lớp nào: ProductService, JwtAuthGuard, FileInterceptor
    Lý do: ProductController phụ thuộc vào ProductService qua constructor (standard DI).
           Sử dụng JwtAuthGuard để xác thực trên các endpoints có @UseGuards.
           Sử dụng FileInterceptor để xử lý file uploads (changeImage endpoint).
           Coupling ở mức chấp nhận được cho NestJS controller.

    COHESION:
    Mức độ: Low Cohesion (tệ)
    Giữa các thành phần: Các endpoint được chia thành 4 nhóm:
           
           Nhóm 1 - Product Retrieval:
           getCategories, getProductsByCategory, getProductsByOwner, getProducts, 
           getProductsWithAdditional, getRandomProducts, getProductById
           
           Nhóm 2 - Product CRUD:
           createProduct, updateProduct, setStatus, deleteProducts
           
           Nhóm 3 - Stock Management:
           productManagerAddStock
           
           Nhóm 4 - Other:
           getMaxProductsDeleteable, getManagerByEmail, changeImage
           
    Lý do: Controller chứa quá nhiều responsibilities:
           - 7 GET endpoints để lấy products với các filter khác nhau
           - 4 endpoints cho CRUD operations
           - 1 endpoint cho stock management
           - 1 endpoint cho image management
           - 1 endpoint cho manager info
           
           Nên được tách thành nhiều controllers hoặc ít nhất là organize endpoints 
           theo feature/responsibility. Ví dụ: ProductController, ProductManagerController, 
           ProductSearchController, etc.
    */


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