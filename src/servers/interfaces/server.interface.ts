import { Document, Types } from 'mongoose';


export interface Channel extends Types.Subdocument {
  _id: Types.ObjectId;
  title: string;
  type: 'text' | 'voice';
  createdAt?: Date;
}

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
	channels: Types.DocumentArray<Channel>;
	isDeleted: Boolean;
};