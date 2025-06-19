import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'src/auth/auth.module';
import { RefreshTokenSchema } from 'src/auth/schemas/refresh-token.schema';
import { IpfsService } from 'src/ipfs/ipfs.service';
import { PostsModule } from 'src/posts/posts.module';
import { S3Service } from 'src/posts/s3.service';
import { SubscriptionSchema } from 'src/servers/schemas/subscription.schema';
import { SwapModule } from 'src/swap/swap.module';
import { AdminUsersController } from './admin.users.controller';
import { AdminUsersService } from './admin.users.service';
import { MailchimpService } from './mailchimp.service';
import { AuthMessage } from './schemas/auth-message.schema';
import { EmailAudienceSchema } from './schemas/email-audience.schema';
import { UserFollowSchema } from './schemas/user-follow.schema';
import { UserReferralSchema } from './schemas/user-referral.schema';
import { UserSchema } from './schemas/user.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]),
    MongooseModule.forFeature([{ name: 'RefreshToken', schema: RefreshTokenSchema }]),
    MongooseModule.forFeature([{ name: 'AuthMessage', schema: AuthMessage }]),
    MongooseModule.forFeature([{ name: 'UserFollow', schema: UserFollowSchema }]),
    MongooseModule.forFeature([{ name: 'EmailAudience', schema: EmailAudienceSchema }]),
    MongooseModule.forFeature([{ name: 'UserReferral', schema: UserReferralSchema }]),
    MongooseModule.forFeature([{name: 'Subscription', schema: SubscriptionSchema}]),
    forwardRef(() => SwapModule),
    AuthModule,
    PostsModule
  ],
  controllers: [UsersController, AdminUsersController],
  providers: [UsersService, S3Service, IpfsService, AdminUsersService, MailchimpService],
})
export class UsersModule {}
