// tasks.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Interval } from '@nestjs/schedule';
import axios from 'axios';
import { Model } from 'mongoose';
import { ExternalPost } from 'src/posts/schemas/externalPost.schema';

@Injectable()
export class TasksService {
	constructor(
		@InjectModel('ExternalPost') private readonly externalPostModel: Model<ExternalPost>,
	) {}

  @Interval(10000)
	async handleInterval() {
		if (process.env.ALLOW_CRON) {
			try {
				const url = `https://cryptonews-api.com/api/v1/category?section=general&items=100&page=1&token=${process.env.CRYPTO_NEWS_API_KEY}`;
				const {data} = await axios.get(url);
				const result = await this.upsertMany(data.data)
			} catch (e) {
				console.log(e)
			}
		}
	}

	private upsertMany = async (documents: any[]) => {
		console.log(documents)
		const bulkOps = documents.map(doc => ({
			updateOne: {
				filter: { news_url: doc.news_url, source_name: doc.source_name, date: doc.date }, 
				update: { $set: doc },
				upsert: true,
			},
		}));
	
		// Execute the bulk operation
		const result = await this.externalPostModel.bulkWrite(bulkOps);
		return result;
	}
}
