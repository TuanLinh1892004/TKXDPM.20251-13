import { CloudModule } from "@/modules/cloud/cloud.module";
import { ProductController } from "@/modules/product/product.controller";
import { ProductService } from "@/modules/product/product.service";
import { Manager, ManagerSchema } from "@/modules/product/schemas/manager.schema";
import { Product, ProductSchema } from "@/modules/product/schemas/product.schema";
import { Book, BookSchema } from "@/modules/product/schemas/product/book.schema";
import { CD, CDSchema } from "@/modules/product/schemas/product/cd.schema";
import { DVD, DVDSchema } from "@/modules/product/schemas/product/dvd.schema";
import { Newspaper, NewspaperSchema } from "@/modules/product/schemas/product/newspaper.schema";
import { UserModule } from "@/modules/user/user.module";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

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