import { Document } from 'mongoose';

export interface Server extends Document {
	userId: string;
	title: string;
	description: string;
	tags: [string];
	image: string;
	followsCount: Number;
	profitability: Number;
	tvl: Number;
	postsCount: Number;
	channels: [{
		title: string;
		type: string;
		createdAt: Date;
	}];
	isDeleted: Boolean;
};