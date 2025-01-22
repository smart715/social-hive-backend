import { Schema, Document } from 'mongoose';

export const OrderSchema = new Schema ({
	orderHash: {
		type: String,
		require: true
	},
	secrets: {
		type: [String],
		default: []
	}
});

export interface Order extends Document {
	orderHash: string;
	secrets: string;
};
