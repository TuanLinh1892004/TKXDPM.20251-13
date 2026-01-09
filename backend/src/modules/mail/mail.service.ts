import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { NotifyDto } from './dto/notify.dto';

@Injectable()
export class MailService {
    constructor(private readonly mailerService: MailerService) { }

    // send mail to user
    async notifyUser(notifyDto: NotifyDto) {
        await this.mailerService.sendMail({
            to: notifyDto.email,
            subject: notifyDto.subject,
            text: notifyDto.content,
        });
    }
}
