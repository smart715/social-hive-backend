import { Schema } from 'mongoose';

export const ServerFollowSchema = new Schema ({
	userId: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true,
		index: true,
	},
	serverId: {
        type: Schema.Types.ObjectId,
        ref: 'Server',
        required: true,
        index: true,
    }
}, {
	timestamps: true,
});