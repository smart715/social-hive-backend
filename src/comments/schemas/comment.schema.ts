import { Schema } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';
import { Post } from '../../posts/interfaces/post.interface';

export const CommentSchema = new Schema({
    postId: {
        type: Schema.Types.ObjectId,
        ref: 'Post',
        required: true,
        index: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    content: {
        type: String,
        required: true,
        maxlength: 1000,
    },
    parentCommentId: {
        type: Schema.Types.ObjectId,
        ref: 'Comment',
        default: null, // Null if it's a top-level comment
    },
    likesCount: {
        type: Number,
        default: 0,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

export interface Comment extends Document {
	userId: User;
	postId: Post;
	content: string;
	parentCommentId: Comment | null;
	likesCount: Number;
	isDeleted: Boolean;
};
