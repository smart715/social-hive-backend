import { Schema } from 'mongoose';

export const RewardClaimSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	rewardRound: {
		type: Number,
		required: true,
		index: true,
	},
	claimedAmount: {
		type: Number,
		default: 0
	},
}, {
	timestamps: true,
});

export interface RewardClaim extends Document {
	userId: Schema.Types.ObjectId;
	rewardRound: number;
    claimedAmount: number;
};