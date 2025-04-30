// tasks.module.ts
import { Global, forwardRef, Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ExternalPostSchema } from 'src/posts/schemas/externalPost.schema';
import { RewardModule } from 'src/reward/reward.module';
import { RewardService } from 'src/reward/reward.service';
import { SwapHistorySchema } from 'src/swap/schemas/swapHistory.schema';
import { SwapModule } from 'src/swap/swap.module';
import { SwapService } from 'src/swap/swap.service';
import { TokenSchema } from 'src/swap/schemas/token.schema';
import { SpenderSchema } from 'src/swap/schemas/spender.schema';
import { OrderSchema } from 'src/swap/schemas/order.schema';

@Global()
@Module({
	imports: [
		MongooseModule.forFeature([{name: 'ExternalPost', schema: ExternalPostSchema}]),
		RewardModule,
		forwardRef(() => SwapModule),
	],
	exports: [TasksService],
  providers: [TasksService],
})
export class TasksModule {}
