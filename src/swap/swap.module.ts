import { Module } from '@nestjs/common';
import { SwapController } from './swap.controller';
import { SwapService } from './swap.service';
import { MongooseModule } from '@nestjs/mongoose';
import { TokenSchema } from './schemas/token.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{name: 'Token', schema: TokenSchema}]),
  ],
  controllers: [SwapController],
  providers: [SwapService]
})
export class SwapModule {}
