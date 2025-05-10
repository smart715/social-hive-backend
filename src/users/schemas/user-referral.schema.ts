import * as mongoose from 'mongoose';

export const UserReferralSchema = new mongoose.Schema ({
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
	}
	}, {
	timestamps: true,
});

export interface UserReferral extends Document {
	referredUserId: mongoose.Schema.Types.ObjectId;
	referredByUserId: mongoose.Schema.Types.ObjectId;
}