import { Schema } from 'mongoose';

export const PostSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	content: {
		type: String,
		required: true,
	},
	media: {
		type: [String],
		default: []
	},
	likesCount: {
		type: Number,
		default: 0
	},
	commentsCount: {
		type: Number,
		default: 0
	},
	isDeleted: {
		type: Boolean,
		default: false,
	},
	editedAt: {
		type: Date,
		default: null, // Null if never edited
	},
	repostId: {
		type: Schema.Types.ObjectId,
		ref: 'Post',
		default: null, // Null if it's not a repost
	},
	repostType: {
		type: String,
		default: null, // Null if it's not a repost
	},
	repostedThought: {
		type: String,
		default: null, // Null if it's not a repost
	},
	repostedCount: {
		type: Number,
		default: 0
	}
}, {
	timestamps: true,
});