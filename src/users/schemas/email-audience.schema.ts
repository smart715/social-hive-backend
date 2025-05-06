import { Schema, Document } from 'mongoose';

export const EmailAudienceSchema = new Schema(
  {
    email: {
		type: String,
		lowercase: true,
	},
  },
  {
    timestamps: true,
  }
);

export interface EmailAudience extends Document {
  email: string;
}
