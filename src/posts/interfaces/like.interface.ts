import { Document } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';
import { Post } from './post.interface';

export interface LikePost extends Document {
	userId: User;
	postId: Post;
};