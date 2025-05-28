import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchema } from './schemas/user.schema';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AuthModule } from 'src/auth/auth.module';
import { AuthMessage } from './schemas/auth-message.schema';
import { UserFollowSchema } from './schemas/user-follow.schema';
import { S3Service } from 'src/posts/s3.service';
import { RefreshTokenSchema } from 'src/auth/schemas/refresh-token.schema';
import { IpfsService } from 'src/ipfs/ipfs.service';
import { AdminUsersController } from './admin.users.controller';
import { AdminUsersService } from './admin.users.service';
import { PostsModule } from 'src/posts/posts.module';
import { MailchimpService } from './mailchimp.service';
import { EmailAudienceSchema } from './schemas/email-audience.schema';
import { UserReferralSchema } from './schemas/user-referral.schema';
import { SubscriptionSchema } from 'src/servers/schemas/subscription.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]),
    MongooseModule.forFeature([{ name: 'RefreshToken', schema: RefreshTokenSchema }]),
    MongooseModule.forFeature([{ name: 'AuthMessage', schema: AuthMessage }]),
    MongooseModule.forFeature([{ name: 'UserFollow', schema: UserFollowSchema }]),
    MongooseModule.forFeature([{ name: 'EmailAudience', schema: EmailAudienceSchema }]),
    MongooseModule.forFeature([{ name: 'UserReferral', schema: UserReferralSchema }]),
    MongooseModule.forFeature([{name: 'Subscription', schema: SubscriptionSchema}]),
    AuthModule,
    PostsModule
  ],
  controllers: [UsersController, AdminUsersController],
  providers: [UsersService, S3Service, IpfsService, AdminUsersService, MailchimpService],
})
export class UsersModule {}
