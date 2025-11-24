import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';

export type PaymentMethod = 'qr' | 'credit_card';

@Injectable()
export class PayOrderService {
    
}
