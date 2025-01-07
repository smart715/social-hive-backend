import { Document } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';

export interface Post extends Document {
	userId: string;
	content: string;
	media: [string];
	likesCount: Number;
	commentsCount: Number;
	isDeleted: Boolean;
	repostId: string | null;
	repostType: string | null;
	repostedThought: string | null;
	repostedCount: number;
};