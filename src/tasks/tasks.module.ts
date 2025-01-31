// tasks.module.ts
import { Global, Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ExternalPostSchema } from 'src/posts/schemas/externalPost.schema';
import { RewardModule } from 'src/reward/reward.module';
import { RewardService } from 'src/reward/reward.service';

@Global()
@Module({
	imports: [
		MongooseModule.forFeature([{name: 'ExternalPost', schema: ExternalPostSchema}]),
		RewardModule
	],
  providers: [TasksService],
})
export class TasksModule {}
