import { Schema } from 'mongoose';

export const RewardDetailSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	postId: {
		type: Schema.Types.ObjectId,
		ref: 'Post',
		index: true,
	},
	likesCount: {
		type: Number,
		default: 0
	},
	commentsCount: {
		type: Number,
		default: 0
	},
	repostsCount: {
		type: Number,
		default: 0
	},
	score: {
		type: Number,
		default: 0,
	},
	rewardRound: {
		type: Number,
		require: true
	}
}, {
	timestamps: true,
});

export interface RewardDetail extends Document {
	userId: Schema.Types.ObjectId;
	postId: Schema.Types.ObjectId;
	likesCount: number;
	commentsCount: number;
	repostsCount: number;
	score: number;
	rewardRound: number;
};