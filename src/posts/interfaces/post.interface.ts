import { Document } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';

export interface Post extends Document {
	userId: User;
	title: string;
	content: string;
	media: [string];
	likesCount: Number;
	commentsCount: Number;
	isDeleted: Boolean;
	repostId: string | null;
};