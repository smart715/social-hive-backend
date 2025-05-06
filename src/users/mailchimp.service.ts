// src/mailchimp/mailchimp.service.ts
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import mailchimp from '@mailchimp/mailchimp_marketing';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmailAudience } from './schemas/email-audience.schema';

@Injectable()
export class MailchimpService {
  private readonly logger = new Logger(MailchimpService.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectModel('EmailAudience') private readonly emailAudienceModel: Model<EmailAudience>,
  ) {
    mailchimp.setConfig({
      apiKey: this.configService.get('MAILCHIMP_API_KEY'),
      server: this.configService.get('MAILCHIMP_SERVER_PREFIX'),
    });
  }

  async addEmailToAudience(email: string): Promise<any> {
    const listId = this.configService.get('MAILCHIMP_AUDIENCE_ID');
    try {
      const oldAudience = await this.emailAudienceModel.findOne({email});
      if (oldAudience) {
        throw new BadRequestException('Email added already');
      } else {
        const response = await mailchimp.lists.addListMember(listId, {
          email_address: email,
          status: 'subscribed', // or 'pending' for double opt-in
        });
        const newAudience = new this.emailAudienceModel({email});
        await newAudience.save();
        return true;
      }
    } catch (error) {
      this.logger.error(`Failed to add email to Mailchimp: ${error.message}`);
      throw error;
    }
  }
}
