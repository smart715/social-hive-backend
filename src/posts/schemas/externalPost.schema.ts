import { Schema } from 'mongoose';

export const ExternalPostSchema = new Schema ({
	news_url: {
		required: true,
		type: String
	},
	image_url: {
		type: String
	},
	title: {
		type: String
	},
	text: {
		type: String
	},
	source_name: {
		type: String
	},
	date: {
		type: Date
	},
	topics: {
		type: [String]
	},
	sentiment: {
		type: String
	},
	type: {
		type: String
	},
	tickers: {
		type: [String]
	},
	source: {
		type: String
	}
}, {
	timestamps: true,
});

export interface ExternalPost extends Document {
	news_url: string;
	image_url: string;
	title: string;
	text: string;
	source_name: string;
	date: Date;
	topics: [string];
	sentiment: string;
	type: string;
	source: string;
	tickers: [string];
};