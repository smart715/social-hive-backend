import { Schema, Document } from 'mongoose';

export const UserFollowSchema = new Schema(
  {
    follower: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    following: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export interface UserFollow extends Document {
  follower: string;
  following: string;
}
