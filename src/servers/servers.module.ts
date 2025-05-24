import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
// import { CommentsService } from 'src/comments/comments.service';
// import { CommentLikeSchema } from 'src/comments/schemas/comment-like.schema';
// import { CommentSchema } from 'src/comments/schemas/comment.schema';
import { UserFollowSchema } from 'src/users/schemas/user-follow.schema';
import { UserSchema } from 'src/users/schemas/user.schema';
import { ServerFollowSchema } from './schemas/follow.schema';
import { ServerSchema } from './schemas/servers.schema';
import { ServersController } from './servers.controller';
import { ServersService } from './servers.service';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Server', schema: ServerSchema}]),
    MongooseModule.forFeature([{name: 'ServerFollow', schema: ServerFollowSchema}]),
    // MongooseModule.forFeature([{name: 'Comment', schema: CommentSchema}]),
    // MongooseModule.forFeature([{name: 'CommentLike', schema: CommentLikeSchema}]),
    MongooseModule.forFeature([{name: 'UserFollow', schema: UserFollowSchema}]),
    MongooseModule.forFeature([{name: 'User', schema: UserSchema}]),
  ],
  providers: [ServersService],
  exports: [ServersService],
  controllers: [ServersController]
})
export class ServersModule {}
