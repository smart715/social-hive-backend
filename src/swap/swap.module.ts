import { forwardRef, Module } from '@nestjs/common';
import { SwapController } from './swap.controller';
import { SwapService } from './swap.service';
import { MongooseModule } from '@nestjs/mongoose';
import { TokenSchema } from './schemas/token.schema';
import { SpenderSchema } from './schemas/spender.schema';
import { OrderSchema } from './schemas/order.schema';
import { SwapHistorySchema } from './schemas/swapHistory.schema';
import { TasksModule } from 'src/tasks/tasks.module';
import { TasksService } from 'src/tasks/tasks.service';
import { ExternalPostSchema } from 'src/posts/schemas/externalPost.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Token', schema: TokenSchema}]),
    MongooseModule.forFeature([{name: 'Spender', schema: SpenderSchema}]),
    MongooseModule.forFeature([{name: 'Order', schema: OrderSchema}]),
    MongooseModule.forFeature([{name: 'SwapHistory', schema: SwapHistorySchema}]),
    MongooseModule.forFeature([{name: 'ExternalPost', schema: ExternalPostSchema}]),
    forwardRef(() => TasksModule),
  ],
  controllers: [SwapController],
  exports: [SwapService],
  providers: [SwapService]
})
export class SwapModule {}
