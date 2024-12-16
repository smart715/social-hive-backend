import { Schema } from 'mongoose';

export const LikePostSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	postId: {
        type: Schema.Types.ObjectId,
        ref: 'Post',
        required: true,
        index: true,
    }
}, {
	timestamps: true,
});