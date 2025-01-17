import { Schema } from 'mongoose';

export const SpenderSchema = new Schema ({
	chainId: {
		type: String,
		require: true
	},
	address: {
		type: String,
		require: true
	},
}, {
	timestamps: true,
});

export interface Spender extends Document {
  chainId: string;
  address: string;
}