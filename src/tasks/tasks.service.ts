// tasks.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, Interval } from '@nestjs/schedule';
import axios from 'axios';
import { Model } from 'mongoose';
import { ExternalPost } from 'src/posts/schemas/externalPost.schema';
import { RewardService } from 'src/reward/reward.service';

@Injectable()
export class TasksService {
	constructor(
		@InjectModel('ExternalPost') private readonly externalPostModel: Model<ExternalPost>,
		private readonly rewardService: RewardService,
	) {}

	/** refreshing the crypto news every 30mins */
	@Interval(1800000)
	async handleInterval() {
		if (process.env.ALLOW_CRON != 'false') {
			try {
				const url = `https://cryptonews-api.com/api/v1/category?section=general&items=100&page=1&token=${process.env.CRYPTO_NEWS_API_KEY}`;
				const {data} = await axios.get(url);
				const result = await this.upsertMany(data.data)

				// checking the news from crypto panic
				const crypto_panic_url = `https://cryptopanic.com/api/pro/v1/posts/?auth_token=${process.env.CRYPTO_PANIC_API_KEY}&metadata=true&public=true&kind=news&page=1`;
				const {data: news_data} = await axios.get(crypto_panic_url);

			} catch (e) {
				console.log(e)
			}
		}
	}

	/** calculate reward every 6hours */
	@Cron('33 3,9,15,21 * * *', { timeZone: 'Europe/Athens' })
	// @Interval(60000)
	async calReward() {
		await this.rewardService.calculateRewards();
	}

	private upsertMany = async (documents: any[]) => {
		const bulkOps = documents.map(doc => ({
			updateOne: {
				filter: { news_url: doc.news_url, source_name: doc.source_name, date: doc.date }, 
				update: { $set: {...doc, source: 'cryptonews-api'} },
				upsert: true,
			},
		}));
	
		// Execute the bulk operation
		const result = await this.externalPostModel.bulkWrite(bulkOps);
		return result;
	}
}
