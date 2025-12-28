import { HttpService } from "@nestjs/axios";
import { BadRequestException, Injectable } from "@nestjs/common";
import { ConvertDto } from "./dto/convert.dto";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";

export type Currency = "VND" | "USD";

@Injectable()
export class CurrencyService {
    constructor(
        private readonly config: ConfigService,
        private readonly http: HttpService,
    ) {}

    async convert(dto: ConvertDto): Promise<number> {
        if (dto.from == dto.to) return dto.value;
        const url = `https://api.currencyapi.com/v3/latest`
        const config = {
            headers: {
                apikey: this.config.getOrThrow("CURRENCY_API")
            }
        }
        try {
            const { data } = await firstValueFrom(
                this.http.get<{
                    data: any
                }>(url, config)
            );
            return dto.value / data.data[dto.from].value * data.data[dto.to].value
        } catch {
            throw new BadRequestException("Currency convert failed");
        }
    }
}