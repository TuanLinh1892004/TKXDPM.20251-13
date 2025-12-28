import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Product, ProductSchema } from "./schemas/product.schema";
import { ProductController } from "./product.controller";
import { ProductService } from "./product.service";
import { Book, BookSchema } from "./schemas/product/book.schema";
import { Newspaper, NewspaperSchema } from "./schemas/product/newspaper.schema";
import { CD, CDSchema } from "./schemas/product/cd.schema";
import { DVD, DVDSchema } from "./schemas/product/dvd.schema";
import { UserModule } from "../user/user.module";
import { Manager, ManagerSchema } from "./schemas/manager.schema";
import { CloudModule } from "../cloud/cloud.module";

@Module({
    imports: [
        UserModule,
        CloudModule,
        MongooseModule.forFeature([
            { name: Manager.name, schema: ManagerSchema },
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
        ]),
    ],
    controllers: [ProductController],
    providers: [ProductService],
    exports: [ProductService]
})
export class ProductModule { }