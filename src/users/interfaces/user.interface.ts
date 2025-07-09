import { Document } from 'mongoose';

export interface User extends Document {
    fullName?: string;
    email: string;
    password: string;
    walletAddress?: string;
    telegramId?: string;
    chain?: string;
    verification: string;
    verified: boolean;
    verificationExpires: Date;
    followerCount: Number;
    bannerImage?: string;
    profileImage?: string;
    signinMethod?: string;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    resetPasswordVerified: boolean;
    userType?: string;
    isActive?: boolean;
    referralCode: string;
}
