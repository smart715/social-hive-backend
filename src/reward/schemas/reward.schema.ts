import { Schema } from 'mongoose';

export const RewardSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	totalScore: {
		type: Number,
		default: 0,
	},
	ranking: {
		type: Number,
		required: true,
	},
	totalReward: {
		type: Number,
		default: 0,
	},
	fromTime: {
		type: Date,
		require: true
	},
	toTime: {
		type: Date,
		require: true
	},
	rewardRound: {
		type: Number,
		require: true
	}
}, {
	timestamps: true,
});

export interface Reward extends Document {
	userId: Schema.Types.ObjectId;
	totalScore: number;
	totalReward: number;
	fromTime: Date;
	toTime: Date;
	rewardRound: number;
};