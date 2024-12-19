import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Service } from './s3.service';
import { PostSchema } from './schemas/post.schema';
import { LikePostSchema } from './schemas/like.schema';
import { CommentsService } from 'src/comments/comments.service';
import { CommentSchema } from 'src/comments/schemas/comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Post', schema: PostSchema}]),
    MongooseModule.forFeature([{name: 'LikePost', schema: LikePostSchema}]),
    MongooseModule.forFeature([{name: 'Comment', schema: CommentSchema}]),
  ],
  providers: [PostsService, CommentsService, S3Service],
  controllers: [PostsController]
})
export class PostsModule {}
