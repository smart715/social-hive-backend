import { Schema } from 'mongoose';

export const CommentLikeSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	commentId: {
        type: Schema.Types.ObjectId,
        ref: 'Comment',
        required: true,
        index: true,
    }
}, {
	timestamps: true,
});


export interface CommentLike extends Document {
	userId: string;
	commentId: string;
};