import { Schema } from 'mongoose';

export const SwapHistorySchema = new Schema ({
    walletAddress: {
		type: String,
		require: true
	},
	srcChainId: {
		type: Number,
		require: true
	},
	srcTokenAddress: {
		type: String,
		require: true
	},
    srcAmount: {
        type: String,
		require: true
    },
    dstChainId: {
		type: Number,
		require: true
	},
	dstTokenAddress: {
		type: String,
		require: true
	},
    dstAmount: {
        type: String,
		require: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    transactionHash: {
        type: String,
        require: true,
        unique: true,
    },
    type: {
        type: String,
        require: true
    },
    status: {
        type: String,
    },
    orderHash: {
        type: String,
    }
}, {
	timestamps: true,
});

export interface SwapHistory extends Document {
    walletAddress: string;
    srcChainId: number;
	srcTokenAddress: string;
    srcAmount: string;
    dstChainId: number;
	dstTokenAddress: string;
    dstAmount: string;
    userId: string;
    transactionHash: string;
    type: string;
    status: string;
    orderHash: string;
}