import { Document } from 'mongoose';

export interface User extends Document {
    fName?: string;
    lName?: string;
    email: string;
    password: string;
    walletAddress?: string;
    chain?: string;
    verification: string;
    verified: boolean;
    verificationExpires: Date;
    followerCount: Number;
}
