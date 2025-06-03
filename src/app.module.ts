import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { CommentsModule } from './comments/comments.module';
import { ContractService } from './contract/contract.service';
import { IpfsService } from './ipfs/ipfs.service';
import { PostsModule } from './posts/posts.module';
import { RewardModule } from './reward/reward.module';
import { ServersModule } from './servers/servers.module';
import { SwapModule } from './swap/swap.module';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.DATABASE_URL),
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    PostsModule,
    ServersModule,
    CommentsModule,
    SwapModule,
    TasksModule,
    RewardModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService, IpfsService, ContractService],
})
export class AppModule {}
