import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Service } from './s3.service';
import { PostSchema } from './schemas/post.schema';
import { LikePostSchema } from './schemas/like.schema';
import { CommentsService } from 'src/comments/comments.service';
import { CommentSchema } from 'src/comments/schemas/comment.schema';
import { CommentLikeSchema } from 'src/comments/schemas/comment-like.schema';
import { UserFollowSchema } from 'src/users/schemas/user-follow.schema';
import { ExternalPostSchema } from './schemas/externalPost.schema';
import { AdminPostsController } from './admin.posts.controller';
import { AdminPostsService } from './admin.posts.service';
import { UserSchema } from 'src/users/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Post', schema: PostSchema}]),
    MongooseModule.forFeature([{name: 'LikePost', schema: LikePostSchema}]),
    MongooseModule.forFeature([{name: 'Comment', schema: CommentSchema}]),
    MongooseModule.forFeature([{name: 'CommentLike', schema: CommentLikeSchema}]),
    MongooseModule.forFeature([{name: 'UserFollow', schema: UserFollowSchema}]),
    MongooseModule.forFeature([{name: 'ExternalPost', schema: ExternalPostSchema}]),
    MongooseModule.forFeature([{name: 'User', schema: UserSchema}]),
  ],
  providers: [PostsService, CommentsService, S3Service, AdminPostsService],
  exports: [PostsService],
  controllers: [PostsController, AdminPostsController]
})
export class PostsModule {}
