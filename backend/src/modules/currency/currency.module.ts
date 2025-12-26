import { Module } from "@nestjs/common";
import { CurrencyService } from "./currency.service";
import { HttpModule } from "@nestjs/axios";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Module({
    imports: [
        HttpModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                timeout: Number(config.get<string>("HTTP_TIMEOUT")),
                maxRedirects: Number(config.get<string>("HTTP_MAX_REDIRECTS"))
            })
        }),
    ],
    providers: [CurrencyService],
    exports: [CurrencyService]
})
export class CurrencyModule { }