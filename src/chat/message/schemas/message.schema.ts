import { Schema } from 'mongoose';

export const MessageSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	channelId: {
		type: String,
		required: true,
	},
	message: {
		type: String,
		required: true,
	},
	isDeleted: {
		type: Boolean,
		default: false,
	},
  	readBy: [
		{ type: Schema.Types.ObjectId, ref: 'User', default: [] }
	],
}, {
	timestamps: true,
});