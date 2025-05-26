import { Schema } from 'mongoose';

export const SubscriptionSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	serverId: {
        type: Schema.Types.ObjectId,
        ref: 'Server',
        required: true,
        index: true,
    },
	type: {
		type: String,
		default: "base",
	},
	startAt: {
		type: Date,
		default: null,
	},
	endAt: {
		type: Date,
		default: null,
	},
	status: {
		type: Boolean,
		default: false,
	},
}, {
	timestamps: true,
});