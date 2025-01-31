import { Module } from '@nestjs/common';
import { RewardService } from './reward.service';
import { RewardController } from './reward.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { RewardSchema } from './schemas/reward.schema';
import { LikePostSchema } from 'src/posts/schemas/like.schema';
import { CommentSchema } from 'src/comments/schemas/comment.schema';
import { PostSchema } from 'src/posts/schemas/post.schema';
import { PostsModule } from 'src/posts/posts.module';
import { RewardClaimSchema } from './schemas/rewardClaim.schema';
import { RewardDetailSchema } from './schemas/rewardDetail.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Reward', schema: RewardSchema}]),
    MongooseModule.forFeature([{name: 'RewardDetail', schema: RewardDetailSchema}]),
    MongooseModule.forFeature([{name: 'RewardClaim', schema: RewardClaimSchema}]),
    MongooseModule.forFeature([{name: 'LikePost', schema: LikePostSchema}]),
    MongooseModule.forFeature([{name: 'Comment', schema: CommentSchema}]),
    MongooseModule.forFeature([{name: 'Post', schema: PostSchema}]),
    PostsModule
  ],
  providers: [RewardService],
  exports: [RewardService],
  controllers: [RewardController]
})
export class RewardModule {}
