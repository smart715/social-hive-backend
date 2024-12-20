import { Module } from '@nestjs/common';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentSchema } from './schemas/comment.schema';
import { PostSchema } from 'src/posts/schemas/post.schema';
import { CommentLikeSchema } from './schemas/comment-like.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Comment', schema: CommentSchema}]),
    MongooseModule.forFeature([{name: 'CommentLike', schema: CommentLikeSchema}]),
    MongooseModule.forFeature([{name: 'Post', schema: PostSchema}]),
  ],
  controllers: [CommentsController],
  providers: [CommentsService]
})
export class CommentsModule {}
