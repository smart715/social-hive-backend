import { Document } from 'mongoose';

export interface Message extends Document {
	userId: string;
	channelId: string;
	message: string;
	isDeleted: Boolean;
};