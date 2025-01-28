// tasks.module.ts
import { Global, Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ExternalPostSchema } from 'src/posts/schemas/externalPost.schema';

@Global()
@Module({
	imports: [
		MongooseModule.forFeature([{name: 'ExternalPost', schema: ExternalPostSchema}]),
	],
  providers: [TasksService],
})
export class TasksModule {}
