import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Product, ProductSchema } from "./schemas/product.schema";
import { ProductsController } from "./products.controller";
import { ProductsService } from "./products.service";
import { Book, BookSchema } from "./schemas/book.schema";
import { Newspaper, NewspaperSchema } from "./schemas/newspaper.schema";
import { CD, CDSchema } from "./schemas/cd.schema";
import { DVD, DVDSchema } from "./schemas/dvd.schema";
import { Category, CategorySchema } from "../categories/schemas/category.schema";

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Product.name,
                schema: ProductSchema,
                discriminators: [
                    { name: Book.name, schema: BookSchema },
                    { name: Newspaper.name, schema: NewspaperSchema },
                    { name: CD.name, schema: CDSchema },
                    { name: DVD.name, schema: DVDSchema },
                ]
            },
            { name: Category.name, schema: CategorySchema }
        ]),
    ],
    controllers: [ProductsController],
    providers: [ProductsService]
})
export class ProductsModule { }