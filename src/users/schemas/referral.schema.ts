import * as mongoose from 'mongoose';

export const ReferralSchema = new mongoose.Schema ({
	referredUserId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	referredByUserId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	status: {
		type: String,
		enum: ['pending', 'rewarded'],
		default: 'pending',
	},
	}, {
	timestamps: true,
});

export interface Referral extends Document {
	referredUserId: mongoose.Schema.Types.ObjectId;
	referredByUserId: mongoose.Schema.Types.ObjectId;
	status: string;
}