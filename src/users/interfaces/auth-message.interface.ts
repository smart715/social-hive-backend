import { Document } from 'mongoose';

export interface AuthMessage extends Document {
    walletAddress: string;
    authMessageStatus: string;
    createdAt: Date;
}
