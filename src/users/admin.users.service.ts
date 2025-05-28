import { Request } from 'express';
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "./interfaces/user.interface";
import { AuthService } from "src/auth/auth.service";
import { LoginUserDto } from "./dto/login-user.dto";
import { UsersService } from "./users.service";
import { GetListDto } from './admindto/get-list.dto';
import { ChangeStatusDto } from './admindto/change-status.dto';
import { ChangeRoleDto } from './admindto/change-role.dto';
import { UserFollow } from './schemas/user-follow.schema';
import { PostsService } from 'src/posts/posts.service';

@Injectable()
export class AdminUsersService {
	constructor(
		@InjectModel('User') private readonly userModel: Model<User>,
		@InjectModel('UserFollow') private readonly userFollowModel: Model<UserFollow>,
		private readonly authService: AuthService,
		private readonly userService: UsersService,
		private readonly postService: PostsService
	) {}

	async adminLogin(req: Request, loginUserDto: LoginUserDto) {
		try {
			const user = await this.userService.findUserByEmail(loginUserDto.email);
			if (!user.password) {
				throw new BadRequestException('Email associated with Wallet. Try to continue with Wallet');
			}
			await this.userService.checkPassword(loginUserDto.password, user);
			if (user.userType != 'admin') {
				throw new BadRequestException('You are not Admin');
			}
			user.signinMethod = 'email';
			await user.save();
			const userInfo = await this.userService.buildRegistrationInfo(user);
			return {
				...userInfo,
				refreshToken: await this.authService.createRefreshToken(req, user._id),
				accessToken: await this.authService.createAccessToken(user._id),
			};
		} catch (error) {
			throw error;
		}
	}

	async getUsers(dto: GetListDto) {
    const { pageNum = 1, pageLength = 10, search, filter, sort } = dto;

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
        : {};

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
    const users: any = await this.userModel
        .find({ ...searchQuery, ...filterQuery })
        .sort(sortQuery)
        .skip(skip)
        .limit(limit)
        .exec();

    // Get the total count for pagination
    const totalCount = await this.userModel.countDocuments({
        ...searchQuery,
        ...filterQuery,
    });

		const data = [];
		for(let i = 0; i < users.length; i++) {
			const postInfo: any = await this.postService.getUserPostCount(users[i]._id);
			data.push({
				_id: users[i]._id,
				fullName: users[i].fullName,
				email: users[i].email,
				profileImage: users[i].profileImage,
				createdAt: users[i].createdAt,
				userType: users[i].userType,
				isActive: users[i].isActive,
				postCount: postInfo.postCount,
				commentCount: postInfo.commentCount,
			})
		}

    return {
        data,
        pagination: {
            total: totalCount,
            pageNum,
            pageLength,
            totalPages: Math.ceil(totalCount / pageLength),
        },
    };
	}

	async changeStatus(body: ChangeStatusDto) {
		const user = await this.userModel.findById(body.userId);
		user.isActive = body.status;
		await user.save();
		return true;
	}

	async changeRole(body: ChangeRoleDto) {
		const user = await this.userModel.findById(body.userId);
		user.userType = body.role;
		await user.save();
		return true;
	}

	async getUserInfo(userId: string) {
		try {
      const user = await this.userModel.findById(userId);
			// get the user following count
			const followingCount = await this.userFollowModel.countDocuments({follower: userId});
			// const postCount = await this.postService
			const data = await this.userService.buildRegistrationInfo(user);
			
      return { ...data, followingCount, followerCount: user.followerCount };
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
    }
	}
}