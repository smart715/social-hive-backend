import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { addMinutes } from 'date-fns';
import { Request } from 'express';
import { Model } from 'mongoose';
import nodemailer from 'nodemailer';
import { AUTH_MESSAGE } from 'src/auth/guards/verify-signature.guard';
import { RefreshToken } from 'src/auth/interfaces/refresh-token.interface';
import { IpfsService } from 'src/ipfs/ipfs.service';
import { Subscription } from 'src/servers/interfaces/subscription.interface';
import { SwapService } from 'src/swap/swap.service';
import { v4 as uuidv4 } from 'uuid';
import { AuthService } from './../auth/auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { ResendOTPDto } from './dto/resend-otp.dto';
import { ChangePasswordDto, ResetPasswordDto, VerifyResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { VerifyOTPDto } from './dto/verify-otp.dto';
import { AuthMessage } from './interfaces/auth-message.interface';
import { User } from './interfaces/user.interface';
import { UserFollow } from './schemas/user-follow.schema';
import { UserReferral } from './schemas/user-referral.schema';
import { GetListDto } from './admindto/get-list.dto';
import { TelegramSignDto } from './dto/telegram-sign.dto';

@Injectable()
export class UsersService {
  private readonly HOURS_TO_VERIFY = 2;
  private readonly transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  
  constructor(
    @InjectModel('User') private readonly userModel: Model<User>,
    @InjectModel('RefreshToken') private readonly refreshTokenModel: Model<RefreshToken>,
    @InjectModel('AuthMessage') private readonly authMessageModel: Model<AuthMessage>,
    @InjectModel('UserFollow') private readonly userFollowModel: Model<UserFollow>,
    @InjectModel('UserReferral') private readonly userReferralModel: Model<UserReferral>,
    @InjectModel('Subscription') private readonly subscriptionModel: Model<Subscription>,
    @Inject(forwardRef(() => SwapService)) private readonly swapService: SwapService,
    private readonly authService: AuthService,
    private readonly ipfsService: IpfsService
  ) {}

  /** check email registered */
  async checkEmailRegistered(email: string): Promise<Boolean> {
    const user = await this.userModel.findOne({email, isDeleted: { $ne: true }});

    if (user) {
      return true;
    } else {
      return false;
    }
  }

  /** create new user when register */
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const user = new this.userModel(createUserDto);
      await this.isEmailUnique(user.email);
      this.setRegistrationInfo(user);
      const newUser = await user.save();
      console.log(newUser)
      if (createUserDto.referralCode) {
        const referrer = await this.userModel.findOne({referralCode: createUserDto.referralCode});
        const referral = new this.userReferralModel({
          referredByUserId: referrer._id,
          referredUserId: newUser._id
        });
        await referral.save();
      }
      
      await this.sendVerificationEmail(user.email, user.verification);
      
      return {...await this.buildRegistrationInfo(user)};
    } catch (error) {
      if (error.name === 'ValidationError') {
        // Map Mongoose validation errors to BadRequestException
        throw new BadRequestException(
          Object.values(error.errors).map((e: any) => ({
            field: e.path,
            message: e.message,
          })),
        );
      }
      throw error;
    }
  }

  /** login with email&password. */
  async login(req: Request, loginUserDto: LoginUserDto) {
    try {
      const user = await this.findUserByEmail(loginUserDto.email);
      if (!user.password) {
        throw new BadRequestException('Email associated with Wallet. Try to continue with Wallet');
      }
      await this.checkPassword(loginUserDto.password, user);
      user.signinMethod = 'email';
      await user.save();
      const userInfo = await this.buildRegistrationInfo(user);
      return {
        ...userInfo,
        refreshToken: await this.authService.createRefreshToken(req, user._id),
        accessToken: await this.authService.createAccessToken(user._id),
      };
    } catch (error) {
      throw error;
    }
  }

  /** generate token from refresh token */
  async generateTokenFromRefresh(req: Request, refreshToken: string) {
    const userRefreshToken = await this.refreshTokenModel.findOne({refreshToken});
    if (!userRefreshToken) {
      throw new BadRequestException('Invalid refreshToken');
    }
    const user = await this.userModel.findById(userRefreshToken.userId);
    const userInfo = await this.buildRegistrationInfo(user);
    return {
      ...userInfo,
      refreshToken: await this.authService.updateRefreshToken(req, userRefreshToken._id),
      accessToken: await this.authService.createAccessToken(user._id),
    };
  }

  /** generate auth message from wallet address. */
  async generateAuthMessage(walletAddress: string) {
    const authMessage = new this.authMessageModel({
      walletAddress,
    });
    await authMessage.save();
    return {
      authMessage: {
        nonce: authMessage.id,
        walletAddress: authMessage.walletAddress,
        message: `${AUTH_MESSAGE}\n\nWallet address:\n${walletAddress.toLowerCase()}\n\nNonce:\n${
          authMessage.id
        }`,
      },
    };
  }

  /** login by wallet address */
  async loginByWallet(req: Request, walletAddress: string): Promise<any> {
    /** check the cid for wallet address from the contract */
    try {
      let foundUser = await this.userModel.findOne({walletAddress});
      /** create new user if wallet isn't exist in database */
      if (!foundUser) {
        foundUser = new this.userModel({
          walletAddress,
          fullName: walletAddress.substring(0, 6),
          signinMethod: 'wallet'
        });
        await foundUser.save();
      } else {
        foundUser.signinMethod = 'wallet';
        await foundUser.save();
      }
  
			this.swapService.getHistories(foundUser._id.toString(), walletAddress);
      /** save data to ipfs */
      const data = this.buildIpfsInfo(foundUser);
      const cid = await this.ipfsService.upload(data);
  
      const userInfo = await this.buildRegistrationInfo(foundUser);
  
      return {
        ...userInfo,
        refreshToken: await this.authService.createRefreshToken(req, foundUser._id),
        accessToken: await this.authService.createAccessToken(foundUser._id),
        cid
      };
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid nonce format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }


  /** login by wallet address */
  async loginByTelegram(req: Request, loginUserDto: TelegramSignDto): Promise<any> {
    /** check the cid for wallet address from the contract */
    try {
      const { privyUserId, telegramId, telegramUsername, telegramFirstName, telegramLastName } = loginUserDto;
      let foundUser = await this.userModel.findOne({telegramId});
      /** create new user if wallet isn't exist in database */
      if (!foundUser) {
        foundUser = new this.userModel({
          telegramId,
          fullName: `${telegramFirstName} ${telegramLastName}` || telegramId.substring(0, 6),
          signinMethod: 'telegram'
        });
        await foundUser.save();
      } else {
        foundUser.signinMethod = 'telegram';
        await foundUser.save();
      }
  
      /** save data to ipfs */
      const data = this.buildIpfsInfo(foundUser);
      const cid = await this.ipfsService.upload(data);
  
      const userInfo = await this.buildRegistrationInfo(foundUser);
  
      return {
        ...userInfo,
        refreshToken: await this.authService.createRefreshToken(req, foundUser._id),
        accessToken: await this.authService.createAccessToken(foundUser._id),
        cid
      };
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid nonce format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** verify by email */
  async verifyEmail(req: Request, verifyUuidDto: VerifyOTPDto): Promise<any> {
    try {
      const user = await this.findByVerification(verifyUuidDto.verification, verifyUuidDto.email);
      await this.setUserAsVerified(user);
      const userInfo = await this.buildRegistrationInfo(user);
      return {
        ...userInfo,
        accessToken: await this.authService.createAccessToken(user._id),
        refreshToken: await this.authService.createRefreshToken(req, user._id),
      };
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** resend otp by email */
  async resendOTP(resendOTPDto: ResendOTPDto): Promise<any> {
    try {
      const user = await this.userModel.findOne({email: resendOTPDto.email});
      if (!user) {
        throw new NotFoundException('Not Found User');
      }
      this.setRegistrationInfo(user);
      await user.save();
      await this.sendVerificationEmail(user.email, user.verification);
      return true;
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** follwing user */
  async followUser(following: string, follower: string): Promise<any> {
    try {
      const followedUser = await this.userModel.findById(following);
      if (!followedUser) {
        throw new NotFoundException("following is not available");
      }
      let userFollow = await this.userFollowModel.findOne({follower, following});
      if (!userFollow) {
        userFollow = new this.userFollowModel({follower, following});
        await userFollow.save();
        await this.userModel.findOneAndUpdate({_id: following}, { $inc: { followerCount: 1 } });
        return true;
      } else {
        throw new BadRequestException("You are already following this user");
      }
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** get followers */
  async getFollowers(userId: string, signedUser: string): Promise<any> {
    try {
      const userFollowers = await this.userFollowModel
      .find({ following: userId })
      .populate('follower', 'fullName walletAddress email profileImage')
      .exec();
      const followersWithFollowed = await Promise.all(
        userFollowers.map(async (userFollower) => {
          // Check if the user has followed this user
          const follow = await this.userFollowModel.findOne({
            following: userFollower.follower,
            follower: signedUser,
          });
      
          // Add isFollowed to the userFollower object
          return {
            ...userFollower.toObject(),
            isFollowed: follow ? true : false,  
          };
        })
      );
      return followersWithFollowed;
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** get followings */
  async getFollowing(userId: string, signedUser: string): Promise<any> {
    try {
      const userFollowings = await this.userFollowModel
      .find({ follower: userId })
      .populate('following', 'fullName walletAddress email profileImage')
      .exec();
      const followingsWithFollowed = await Promise.all(
        userFollowings.map(async (userFollower) => {
          // Check if the user has followed this user
          const follow = await this.userFollowModel.findOne({
            following: userFollower.following,
            follower: signedUser,
          });
      
          // Add isFollowed to the userFollower object
          return {
            ...userFollower.toObject(),
            isFollowed: follow ? true : false,  
          };
        })
      );
      return followingsWithFollowed;
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** get user information */
  async getUserById(userId: string): Promise<any> {
    try {
      const user = await this.userModel.findById(userId);
      return await this.buildRegistrationInfo(user);
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** unfollow user */
  async unfollowUser(following: string, follower: string): Promise<any> {
    try {
      let userFollow = await this.userFollowModel.findOne({follower, following});
      if (userFollow) {
        await this.userFollowModel.findOneAndDelete({follower, following});
        await this.userModel.findOneAndUpdate({_id: following}, { $inc: { followerCount: -1 } });
        return true;
      } else {
        throw new NotFoundException('Follow relationship not found');
      }
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
  }

  /** update profile */
  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto, bannerImage?: string | null, profileImage?: string | null) {
    const user = await this.userModel.findById(userId);
    /** check email was changed */
    let isEmailChanged = false;
    let newEmail = "";
    if (updateProfileDto.email && updateProfileDto.email != "" && user.email != updateProfileDto.email) {
      isEmailChanged = true;
      await this.isEmailUnique(updateProfileDto.email);
      this.setRegistrationInfo(user);
      await user.save();
      await this.sendVerificationEmail(updateProfileDto.email, user.verification);
    } else if (updateProfileDto.email == "" && user.email && user.email != "") {
      isEmailChanged = true;
    }
    if (isEmailChanged) {
      user.verified = false;
      newEmail = updateProfileDto.email;
    }


    const updatedData = {
      ...updateProfileDto, 
      email: newEmail,
      bannerImage: bannerImage === '' ? null : bannerImage ?? user.bannerImage, 
      profileImage: profileImage === '' ? null : profileImage ?? user.profileImage,
      verified: user.verified
    };
    
    /** check wallet is changed */
    let isWalletChanged = false;
    console.log(user.walletAddress, updateProfileDto.walletAddress)
    if (user.walletAddress != updateProfileDto.walletAddress) {
      isWalletChanged = true;
    }

    const updatedUser = await this.userModel.findOneAndUpdate({_id: userId}, updatedData);

    /** if wallet is changed, save user data to ipfs */
    if (isWalletChanged && updateProfileDto.walletAddress) {
      const data = this.buildIpfsInfo(updatedUser);
      const cid = await this.ipfsService.upload(data);
      return {success: true, cid};
    }
    return {success: true, emailChanged: isEmailChanged};
  }

  /** udpate email */
  async updateEmail(userId: string, email: string) {
    const user = await this.userModel.findById(userId);
    if (email && email != '') {
      await this.isEmailUnique(email);
      this.setRegistrationInfo(user);
      await user.save();
      await this.sendVerificationEmail(email, user.verification);
      return {sent_email: true}
    } else {
      user.email = email;
      user.verified = false;
      await user.save();
      return {sent_email: false}
    }
  }

  async verifyUpdatedEmail(userId, email, verification) {
    const user = await this.userModel.findById(userId);
    if (user.verification != verification) {
      throw new BadRequestException('Code is not correct');
    }
    console.log(user.verificationExpires, new Date())
    if (user.verificationExpires < new Date()) {
      throw new BadRequestException('OTP expired. Try again with new OTP');
    }
    user.email = email;
    user.verified = true;
    await user.save();
    return true;
  }

  /** send reset token to user's email */
  async sendResetPasswordToken(email: string): Promise<any> {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new BadRequestException('Email is not available');
    }

    user.resetPasswordToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordExpires = addMinutes(new Date(), this.HOURS_TO_VERIFY);
    await user.save();

    await this.sendResetPasswordEmail(email, user.resetPasswordToken);
    return user;
  }

  /** verify reset password */
  async verifyResetPassword(verifyResetPasswordDto: VerifyResetPasswordDto) {
    const {token} = verifyResetPasswordDto;
    const user = await this.userModel.findOne({
      resetPasswordToken: token,
    });
    if (user.resetPasswordExpires.getTime() < Date.now()) {
      throw new BadRequestException('OTP was Expired')
    }
    if (!user) {
      throw new BadRequestException('Incorrect OTP');
    } else {
      user.resetPasswordVerified = true;
      await user.save();
      return {userId: user._id};
    }
  }

  /** reset password */
  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<boolean> {
    try {
      const { userId, newPassword } = resetPasswordDto;
      
      const user = await this.userModel.findOne({
        _id: userId,
        resetPasswordVerified: true, // Ensure token is not expired
      });
  
      if (!user) {
        throw new BadRequestException('Not Verified yet');
      } else {
        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        user.resetPasswordVerified = false;
        await user.save();
    
        return true;
      }
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }

  }

  /** change password */
  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<any> {
    const { oldPassword, newPassword } = changePasswordDto;

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Old password is not correct');
    }

    user.password = changePasswordDto.newPassword;
    await user.save();

    return {message: 'Password changed successfully'};
  }

  /** get user referral code by wallet address */
  async getReferralCode(userId: string): Promise<any> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (!user.referralCode || user.referralCode == '') {
      // generate a new referral code
      user.referralCode = uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase();
      await user.save();
    }
    // calculate the referral points and referred user's count
    const referredUserCount = await this.userReferralModel.countDocuments({referredByUserId: userId});
    const referredCount = await this.userReferralModel.countDocuments({referredUserId: userId});
    const referralPoints = referredUserCount * 100 + referredCount * 50; // 10 points for each referred user
    return {referralCode: user.referralCode, referredUserCount, referralPoints};
  }

  /** get user referral code by wallet address */
  async getReferredUsers(dto: GetListDto, userId: string): Promise<any> {
    const { pageNum = 1, pageLength = 10, search, filter, sort } = dto;
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Pagination
    const skip = (pageNum - 1) * pageLength;
    const limit = pageLength;

    // Search
    const searchQuery = search
        ? {
              $or: [
                  { fullName: { $regex: search, $options: 'i' } },
                  { email: { $regex: search, $options: 'i' } },
                  { walletAddress: { $regex: search, $options: 'i' } },
              ],
          }
        : {referredByUserId: userId};

    // Filter
    let filterQuery = {};
    if (filter) {
        try {
            filterQuery = JSON.parse(filter);
        } catch (e) {
            console.error('Invalid filter format');
        }
    }

    // Sorting
    const sortQuery = sort ? JSON.parse(sort) : { createdAt: -1 };
    // Query the database
    const users: any = await this.userReferralModel
        .find({ ...searchQuery, ...filterQuery })
        .sort(sortQuery)
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'referredUserId',
          select: 'fullName email walletAddress profileImage', // select only needed fields
        })
        .exec();

    // Get the total count for pagination
    const totalCount = await this.userReferralModel.countDocuments({
        ...searchQuery,
        ...filterQuery,
    });


    return {
        data: users,
        total: totalCount,
        pagination: {
            total: totalCount,
            pageNum,
            pageLength,
            totalPages: Math.ceil(totalCount / pageLength),
        },
    };
  }


  /** private functions to be used */

  private async isEmailUnique(email: string) {
    const user = await this.userModel.findOne({email});
    if (user) {
      throw new BadRequestException('Email must be unique.');
    }
  }

  private setRegistrationInfo(user): any {
    // user.verification = v4();
    user.verification = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationExpires = addMinutes(new Date(), this.HOURS_TO_VERIFY);
  }


  public async buildRegistrationInfo(user): Promise<any> {
    try{
        const userSubscribesRaw = await this.subscriptionModel
        .find({
          userId: user._id,
          status: true,
          startAt: { $lte: new Date() },
          endAt: { $gte: new Date() },
        })
        .populate('serverId', 'image') 
        .exec();

      const userSubscribes = userSubscribesRaw.map((sub) => {
        const subObj = sub.toObject();

        return {
          ...subObj,
          image: subObj.serverId?.image || "",
          serverId: subObj.serverId?._id?.toString() || "",
        };
      });

      const userRegistrationInfo = {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        email_verified: user.verified,
        walletAddress: user.walletAddress,
        bannerImage: user.bannerImage,
        profileImage: user.profileImage,
        signinMethod: user.signinMethod,
        isActive: user.isActive,
        followerCount: user.followerCount,
        servers: userSubscribes,
      };
      return userRegistrationInfo;
    }catch(e){
      return {};
    }

  }


  private buildIpfsInfo(user): any {
    return {
      id: user._id,
      walletAddress: user.walletAddress,
      fullName: user.fullName,
      email: user.email,
      bannerImage: user.bannerImage,
      profileImage: user.profileImage,
    }
  }

  public async findUserByEmail(email: string): Promise<User> {
    const user = await this.userModel.findOne({email});
    if (!user) {
      throw new NotFoundException('Wrong email.');
    } else if (!user.verified) {
      throw new NotFoundException('Not verified yet.');
    }
    return user;
  }

  public async checkPassword(attemptPass: string, user) {
    const match = await bcrypt.compare(attemptPass, user.password);
    if (!match) {
      throw new NotFoundException('Email and password are not match.');
    }
    return match;
  }

  private async findByVerification(verification: string, email: string): Promise<User> {
    const user = await this.userModel.findOne({email});
    if (!user) {
      throw new NotFoundException('Incorrect User');
    }
    if (user.verification != verification) {
      throw new BadRequestException('Incorrect OTP');
    }
    if (user.verificationExpires < new Date()) {
      throw new BadRequestException('OTP expired. Try again with new OTP');
    }
    return user;
  }

  private async setUserAsVerified(user) {
    user.verified = true;
    user.signinMethod = 'email';
    await user.save();
  }

  private async sendVerificationEmail(email: string, verification: string): Promise<void> {
    const mailOptions = {
      from: '"Agoria"',
      to: email,
      subject: 'Email Verification',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              background-color: #f9f9f9;
              margin: 0;
              padding: 0;
            }
            .email-container {
              max-width: 600px;
              margin: 20px auto;
              background-color: #ffffff;
              border: 1px solid #dddddd;
              border-radius: 8px;
              overflow: hidden;
            }
            .email-header {
              background-color: #4CAF50;
              color: white;
              text-align: center;
              padding: 20px;
              font-size: 24px;
            }
            .email-content {
              padding: 20px;
              color: #333333;
            }
            .otp {
              font-size: 24px;
              font-weight: bold;
              color: #4CAF50;
              text-align: center;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              padding: 10px;
              background-color: #f1f1f1;
              font-size: 12px;
              color: #555555;
            }
            a {
              color: #4CAF50;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="email-header">
              Agoria Email Verification
            </div>
            <div class="email-content">
              <p>Dear User,</p>
              <p>Thank you for registering with Agoria. To complete your registration, please use the OTP below:</p>
              <div class="otp">${verification}</div>
              <p>This OTP will expire in <strong>${this.HOURS_TO_VERIFY} minutes</strong>. Please enter it promptly.</p>
              <p>If you did not request this email, you can safely ignore it.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Agoria. All rights reserved.</p>
              <p><a href="https://agoraswap.io">Visit our website</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.log(error)
      throw new Error('Could not send verification email.');
    }
  }

  private async sendResetPasswordEmail(email: string, verification: string): Promise<void> {
    const mailOptions = {
      from: '"Agoria"',
      to: email,
      subject: 'Reset Password Verification',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              background-color: #f9f9f9;
              margin: 0;
              padding: 0;
            }
            .email-container {
              max-width: 600px;
              margin: 20px auto;
              background-color: #ffffff;
              border: 1px solid #dddddd;
              border-radius: 8px;
              overflow: hidden;
            }
            .email-header {
              background-color: #4CAF50;
              color: white;
              text-align: center;
              padding: 20px;
              font-size: 24px;
            }
            .email-content {
              padding: 20px;
              color: #333333;
            }
            .otp {
              font-size: 24px;
              font-weight: bold;
              color: #4CAF50;
              text-align: center;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              padding: 10px;
              background-color: #f1f1f1;
              font-size: 12px;
              color: #555555;
            }
            a {
              color: #4CAF50;
              text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="email-header">
              Reset Password Verification
            </div>
            <div class="email-content">
              <p>Dear User,</p>
              <p>Your OTP for reset password is:</p>
              <div class="otp">${verification}</div>
              <p>This OTP will expire in <strong>${this.HOURS_TO_VERIFY} minutes</strong>. Please enter it promptly.</p>
              <p>If you did not request this email, you can safely ignore it.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Agoria. All rights reserved.</p>
              <p><a href="https://agoraswap.io">Visit our website</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.log(error)
      throw new Error('Could not send verification email.');
    }
  }
}
