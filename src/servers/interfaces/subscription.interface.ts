import { Document } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';
import { Server } from './server.interface';

export interface Subscription extends Document {
	userId: User;
	serverId: Server;
	type: String;
	startAt: Date;
	endAt: Date;
	status: Boolean;
};