import * as mongoose from 'mongoose';
import { AuthMessageStatus } from 'src/auth/guards/verify-signature.guard';

export const AuthMessage = new mongoose.Schema ({
	walletAddress: {
		type: String,
	},
	authMessageStatus: {
		type: String,
		default: AuthMessageStatus.pending
	},
}, {
	timestamps: true,
});