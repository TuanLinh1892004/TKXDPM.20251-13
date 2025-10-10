import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ExampleService {
    constructor(private configService: ConfigService) {}

    getHello(): string {
        return this.configService.get<string>('randomWords') || "";
    }

    getId(id: string): string {
        return id;
    }
}