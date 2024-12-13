import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { PostSchema } from './schemas/post.schema';
import { S3Service } from './s3.service';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Post', schema: PostSchema}]),
  ],
  providers: [PostsService, S3Service],
  controllers: [PostsController]
})
export class PostsModule {}
