import { Injectable } from "@nestjs/common";
import { GatewayInterface } from '../interfaces/gateway.interface';

@Injectable()
export class VietQRGateway implements GatewayInterface {
    constructor(

    ) {}

    async createTransaction() {
        
    }
}