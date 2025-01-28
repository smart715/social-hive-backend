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
		type: String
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
	date: string;
	topics: [string];
	sentiment: string;
	type: string;
	tickers: [string];
};