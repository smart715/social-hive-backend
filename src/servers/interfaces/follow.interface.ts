import { Document } from 'mongoose';
import { User } from 'src/users/interfaces/user.interface';
import { Server } from './server.interface';

export interface ServerFollow extends Document {
	userId: User;
	serverId: Server;
};