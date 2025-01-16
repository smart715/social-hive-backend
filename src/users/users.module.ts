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

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]),
    MongooseModule.forFeature([{ name: 'RefreshToken', schema: RefreshTokenSchema }]),
    MongooseModule.forFeature([{ name: 'AuthMessage', schema: AuthMessage }]),
    MongooseModule.forFeature([{ name: 'UserFollow', schema: UserFollowSchema }]),
    AuthModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, S3Service, IpfsService],
})
export class UsersModule {}
