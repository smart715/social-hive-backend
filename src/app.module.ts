import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { CommentsModule } from './comments/comments.module';
import { SwapModule } from './swap/swap.module';
import { IpfsService } from './ipfs/ipfs.service';
import { TasksService } from './tasks/tasks.service';
import { TasksModule } from './tasks/tasks.module';
import { ScheduleModule } from '@nestjs/schedule';
import { RewardModule } from './reward/reward.module';
import { ContractService } from './contract/contract.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.DATABASE_URL),
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    PostsModule,
    CommentsModule,
    SwapModule,
    TasksModule,
    RewardModule,
  ],
  controllers: [AppController],
  providers: [AppService, IpfsService, ContractService],
})
export class AppModule {}
