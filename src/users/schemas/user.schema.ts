import * as mongoose from 'mongoose';
import * as validator from 'validator';
import * as bcrypt from 'bcrypt';

export const UserSchema = new mongoose.Schema ({
	fName: {
		type: String,
		minlength: 2,
		maxlength: 255,
	},
	lName: {
		type: String,
		minlength: 2,
		maxlength: 255,
	},
	email: {
		type: String,
		lowercase: true,
		minlength: 6,
		maxlength: 255,
		validate: validator.isEmail,
	},
	password: {
		type: String,
		minlength: 6,
		maxlength: 1024,
	},
	walletAddress: {
		type: String,
		minlength: 6,
		maxlength: 255,
	},
	chain: {
		type: String,
	},
	verification: {
        type: String,
        // validate: validator.isUUID,
    },
    verified: {
        type: Boolean,
        default: false,
    },
    verificationExpires: {
        type: Date,
        default: Date.now,
    },
	followerCount: {
		type: Number,
		default: 0
	}
}, {
	timestamps: true,
});

/* hash password before saving new user. */
UserSchema.pre('save', async function(next) {
	try {
		if (!this.isModified('password')) {
			return next();
		}
		const hashed = await bcrypt.hash(this['password'], 10);
		this['password'] = hashed;
		return next();
	} catch (err) {
		return next(err);
	}
});
