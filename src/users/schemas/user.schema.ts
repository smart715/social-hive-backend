import * as mongoose from 'mongoose';
import * as validator from 'validator';
import * as bcrypt from 'bcrypt';

export const UserSchema = new mongoose.Schema ({
	fullName: {
		type: String,
		minlength: 2,
		maxlength: 255,
	},
	email: {
		type: String,
		lowercase: true,
	},
	password: {
		type: String,
		minlength: 6,
		maxlength: 1024,
	},
	walletAddress: {
		type: String,
	},
	telegramId: {
		type: String,
	},
	chain: {
		type: String,
	},
	verification: {
		type: String,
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
	},
	bannerImage: {
		type: String
	},
	profileImage: {
		type: String
	},
	signinMethod: {
		type: String,
		default: 'email'
	},
	resetPasswordToken: {
		type: String,
		default: null,
	},
	resetPasswordExpires: {
		type: Date,
		default: null,
	},
	resetPasswordVerified: {
		type: Boolean,
		default: false,
	},
	userType: {
		type: String,
		default: 'normal'
	},
	isActive: {
		type: Boolean,
		default: false
	},
	referralCode: {
		type: String,
		default: ""
	},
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
