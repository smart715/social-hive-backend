import { BadRequestException, Injectable } from "@nestjs/common";
import { Model } from "mongoose";
import { LikePost } from "./interfaces/like.interface";
import { Post } from "./interfaces/post.interface";
import { UserFollow } from "src/users/schemas/user-follow.schema";
import { ExternalPost } from "./schemas/externalPost.schema";
import { InjectModel } from "@nestjs/mongoose";
import { GetListDto } from "src/users/admindto/get-list.dto";
import { User } from "src/users/interfaces/user.interface";
import moment from 'moment';

@Injectable()
export class AdminPostsService {
	constructor(
		@InjectModel('Post') private readonly postModel: Model<Post>,
		@InjectModel('User') private readonly userModel: Model<User>,
		@InjectModel('LikePost') private readonly likePostModel: Model<LikePost>,
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		@InjectModel('UserFollow') private readonly userFollowModel: Model<UserFollow>,
		@InjectModel('ExternalPost') private readonly externalPostModel: Model<ExternalPost>,
	) { }

	async getPosts(dto: GetListDto) {
		const { pageNum = 1, pageLength = 10, search, filter, sort } = dto;

		// Pagination
		const skip = (pageNum - 1) * pageLength;
		const limit = pageLength;

		// Search (By post content OR creator's email OR creator's full name)
		const searchQuery = search
				? {
							$or: [
									{ content: { $regex: search, $options: "i" } },
									{ "creator.email": { $regex: search, $options: "i" } },
									{ "creator.fullName": { $regex: search, $options: "i" } },
							],
					}
				: {};

		// Filter (Parse JSON safely)
		let filterQuery: any = {};
		if (filter) {
				try {
						const parsedFilter = JSON.parse(filter);
						if (parsedFilter.mediaType) {
								if (parsedFilter.mediaType === "image") {
										filterQuery.media = { $elemMatch: { $regex: /\.(jpg|png|jpeg|gif)$/i } };
								} else if (parsedFilter.mediaType === "video") {
										filterQuery.media = { $elemMatch: { $regex: /\.(mp4|mov|avi)$/i } };
								} else if (parsedFilter.mediaType === "textonly") {
										filterQuery.media = { $size: 0 }; // No media
								}
						}
				} catch (e) {
						console.error("Invalid filter format");
				}
		}

		// Sorting
		const sortQuery = sort ? JSON.parse(sort) : { createdAt: -1 };

		// Query the database
		const result = await this.postModel
				.aggregate([
						// Lookup to get the creator's email and full name
						{
								$lookup: {
										from: "users",
										localField: "userId",
										foreignField: "_id",
										as: "creator",
								},
						},
						{ $unwind: "$creator" }, // Convert creator array into an object
						{
								$match: { ...searchQuery, ...filterQuery, isDeleted: false }, // Apply search & filter
						},
						{
							$facet: {
									metadata: [{ $count: "total" }],
									data: [
											{ $sort: sortQuery },
											{ $skip: skip },
											{ $limit: limit },
									],
							},
					},
				])
				.exec();


		const posts = result[0].data;
		const total = result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;
		
		return {
				posts,
				total,
				pageNum,
				pageLength,
				totalPages: Math.ceil(total / pageLength),
		};
	}

	async deletePost(postId: string) {
		try {
			const post = await this.postModel.findById(postId);
			post.isDeleted = true;
			await post.save();
			return true;
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
				throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
			}
			throw error;			
		}
	}

	async getTotalInfo() {
		try {
			/** get total users */
			const totalUserCnt = await this.userModel.countDocuments();
			/** get total posts */
			const totalPostCnt = await this.postModel.countDocuments({repostId: null, isDeleted: false});
			/** get total likes */
			const totalLikesCnt = await this.likePostModel.countDocuments();
			/** get total comments */
			const totalCommentsCnt = await this.commentModel.countDocuments({isDeleted: false});
			/** get total reposts */
			const totalRepostsCnt = await this.postModel.countDocuments({repostId: {$ne: null}, isDeleted: false});
			return {
				totalUserCnt,
				totalPostCnt,
				totalLikesCnt,
				totalCommentsCnt,
				totalRepostsCnt
			}
		} catch (error) {
			throw error;
		}
	}

  async getUserChartData(type: string) {
    const today = moment().startOf('day');
    let result = [];

    if (type === 'day') {
      // Get user count for each of the past 7 days
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'days').startOf('day');
        const end = moment().subtract(i, 'days').endOf('day');
        const count = await this.userModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
        result.push({ date: start.format('YYYY-MM-DD'), users: count });
      }
    } else if (type === 'week') {
      // Get user count for each of the past 7 weeks
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'weeks').startOf('week');
        const end = moment().subtract(i, 'weeks').endOf('week');
				const count = await this.userModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
        result.push({ date: start.format('YYYY-MM-DD'), users: count });
      }
    } else if (type === 'month') {
      // Get user count for each of the past 7 months
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'months').startOf('month');
        const end = moment().subtract(i, 'months').endOf('month');
        const count = await this.userModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
        result.push({ date: start.format('YYYY-MM-DD'), users: count });
      }
    }

    return result;
  }

	async getPostChartData(type: string) {
    const today = moment().startOf('day');
    let result = [];

    if (type === 'day') {
      // Get user count for each of the past 7 days
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'days').startOf('day');
        const end = moment().subtract(i, 'days').endOf('day');
        
				const postsCount = await this.postModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
				const likesCount = await this.likePostModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
				const commentsCount = await this.commentModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
        result.push({ date: start.format('YYYY-MM-DD'), post: postsCount, like: likesCount, comment: commentsCount });
      }
    } else if (type === 'week') {
      // Get user count for each of the past 7 weeks
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'weeks').startOf('week');
        const end = moment().subtract(i, 'weeks').endOf('week');
        const postsCount = await this.postModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
				const likesCount = await this.likePostModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
				const commentsCount = await this.commentModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
        result.push({ date: start.format('YYYY-MM-DD'), post: postsCount, like: likesCount, comment: commentsCount });
      }
    } else if (type === 'month') {
      // Get user count for each of the past 7 months
      for (let i = 6; i >= 0; i--) {
        const start = moment().subtract(i, 'months').startOf('month');
        const end = moment().subtract(i, 'months').endOf('month');
        const postsCount = await this.postModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
				const likesCount = await this.likePostModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() } });
				const commentsCount = await this.commentModel.countDocuments({ createdAt: { $gte: start.toDate(), $lte: end.toDate() }, isDeleted: false });
        result.push({ date: start.format('YYYY-MM-DD'), post: postsCount, like: likesCount, comment: commentsCount });
      }
    }

    return result;
  }

	async getTopPosts() {
		const posts = await this.postModel.aggregate([
			{
				$addFields: {
					totalEngagement: { $add: ['$likesCount', '$commentsCount', '$repostedCount'] }
				}
			},
			{ $sort: { totalEngagement: -1 } }, // Sort in descending order
			{ $limit: 3 }, // Get top 3 posts
			{ $project: { content: 1, likesCount: 1, commentsCount: 1, repostedCount: 1, totalEngagement: 1 } } // Select fields
		]);
	
		return posts;
	}
	
	async getRecentPosts() {
		const posts = await this.postModel.find().sort({createdAt: -1}).limit(3);
		return posts;
	}
}