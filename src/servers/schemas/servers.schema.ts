import { Schema } from 'mongoose';

export const ServerSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	title: {
		type: String,
		required: true,
	},
	description: {
		type: String,
		required: true,
	},
	tags: {
		type: [String],
		default: []
	},
	image: {
		type: String,
		required: true,
	},
	followsCount: {
		type: Number,
		default: 0
	},
	profitability: {
		type: Number,
		default: 0.0
	},
	tvl: {
		type: Number,
		default: 0
	},
	postsCount: {
		type: Number,
		default: 0
	},
	channels: {
		type: [{
			title: {
				type: String,
				required: true,
			},
			type: {
				type: String,
				required: true,
			},
			createdAt: {
				type: Date,
				default: Date.now,
			}
		}],
		default: []
	},
	isDeleted: {
		type: Boolean,
		default: false,
	},
	editedAt: {
		type: Date,
		default: null, // Null if never edited
	},
}, {
	timestamps: true,
});