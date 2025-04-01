// tasks.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, Interval } from '@nestjs/schedule';
import axios from 'axios';
import { Model } from 'mongoose';
import { ExternalPost } from 'src/posts/schemas/externalPost.schema';
import { RewardService } from 'src/reward/reward.service';
import { delay } from 'src/utils';
const https = require("https");

const agent = new https.Agent({
    keepAlive: true,
    rejectUnauthorized: false, // If there's a certificate issue (not recommended for production)
});

const axiosConfig = {
    httpsAgent: agent,
    timeout: 10000, // 10 seconds timeout
};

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
				// const url = `https://cryptonews-api.com/api/v1/category?section=general&items=100&page=1&token=${process.env.CRYPTO_NEWS_API_KEY}`;
				// const {data} = await axios.get(url);
				// const result = await this.upsertMany(data.data, 'cryptonews-api')

				// checking the news from crypto panic
				for(let page = 1; page <= 5; page++) {
					const data = []
					const crypto_panic_url = `https://cryptopanic.com/api/pro/v1/posts/?auth_token=${process.env.CRYPTO_PANIC_API_KEY}&metadata=true&public=true&kind=news&page=${page}`;
					const {data: news_data} = await axios.get(crypto_panic_url, axiosConfig);
					await delay(1000);
					for(let i = 0; i < news_data.results.length; i++) {
						data.push({
							news_url: news_data.results[i].url,
							image_url: news_data.results[i].metadata.image,
							title: news_data.results[i].title,
							text: news_data.results[i].metadata.description,
							date: news_data.results[i].published_at,
							type: 'news',
						})
					}
					const result = await this.upsertMany(data, 'cryptopanic')
					console.log(result)
				}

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

	private upsertMany = async (documents: any[], source) => {
		const bulkOps = documents.map(doc => ({
			updateOne: {
				filter: { news_url: doc.news_url, source_name: doc.source_name, date: doc.date }, 
				update: { $set: {...doc, source} },
				upsert: true,
			},
		}));
	
		// Execute the bulk operation
		const result = await this.externalPostModel.bulkWrite(bulkOps);
		return result;
	}
}
