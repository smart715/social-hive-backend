import { Schema } from 'mongoose';

export const TokenSchema = new Schema ({
	chainId: {
		type: String,
		require: true
	},
	address: {
		type: String,
		require: true
	},
	symbol: {
		type: String,
		require: true
	},
	decimals: {
		type: Number,
		require: true
	},
	name: {
		type: String,
		require: true
	},
	logoURI: {
		type: String,
		require: true
	},
	eip2612: {
		type: Boolean,
		require: true
	},
	tags: {
		type: [String],
	}
}, {
	timestamps: true,
});

export interface Token extends Document {
  chainId: string;
  address: string;
  symbol: string;
  decimals: string;
  name: string;
  logoURI: string;
  eip2612: boolean;
  tags: [string];
}