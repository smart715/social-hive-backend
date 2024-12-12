import * as mongoose from 'mongoose';
import * as validator from 'validator';
import * as bcrypt from 'bcrypt';

export const UserSchema = new mongoose.Schema ({
	fName: {
		type: String
	},
	lName: {
		type: String
	},
	email: {
		type: String,
		lowercase: true,
		validate: validator.isEmail,
		required: [true, 'EMAIL_IS_BLANK'],
	},
	password: {
		type: String,
		required: [true, 'PASSWORD_IS_BLANK'],
	},
	walletAddress: {
		type: String,
	},
	chain: {
		type: String,
	}
}, {
	timestamps: true,
});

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
