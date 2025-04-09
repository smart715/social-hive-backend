import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { CreatePostDto } from './dto/create-post.dto';
import { Post } from './interfaces/post.interface';
import { LikePost } from './interfaces/like.interface';
import { RepostDto } from './dto/repost.dto';
import { GetPostDto } from './dto/get-post.dto';
import { UserFollow } from 'src/users/schemas/user-follow.schema';
import { SignedUserDto } from 'src/users/dto/signed-user.dto';
import { ExternalPost } from './schemas/externalPost.schema';

@Injectable()
export class PostsService {
	constructor(
		@InjectModel('Post') private readonly postModel: Model<Post>,
		@InjectModel('LikePost') private readonly likePostModel: Model<LikePost>,
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		@InjectModel('UserFollow') private readonly userFollowModel: Model<UserFollow>,
		@InjectModel('ExternalPost') private readonly externalPostModel: Model<ExternalPost>,
	) { }

	/** creating post */
	async createPost(createPostDto: CreatePostDto, mediaUrls: string[], userId): Promise<Post> {
		try {
			const post = new this.postModel({userId, ...createPostDto, media: mediaUrls});
			await post.save();
			return post;
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** creating post */
	async updatePost(postId, createPostDto: CreatePostDto, mediaUrls: string[], userId): Promise<Post> {
		try {
			return await this.postModel.findOneAndUpdate({_id: postId}, {userId, ...createPostDto, media: mediaUrls, createdAt: new Date()});
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting all posts */
	async getAllPosts(getPostDto: GetPostDto): Promise<any> {
		try {
			const query: any = { isDeleted: false }; // Base query
	
			// Add userId to the query if it exists in getPostDto
			if (getPostDto.userId) {
				query.userId = getPostDto.userId;
			}
			const totalCount = await this.postModel.countDocuments(query);

			const posts = await this.postModel
					.find(query)
					.populate('userId', 'fullName walletAddress email profileImage')
					.sort({ createdAt: -1 })
					.skip((getPostDto.pageNum - 1) * getPostDto.pageLength) 
					.limit(getPostDto.pageLength) 
					.exec();
	
			// Check if the user has liked each post
			const postsWithLikes = await Promise.all(
				posts.map(async (post) => {
					// Check if the user has liked this post
					const like = await this.likePostModel.findOne({
						userId: getPostDto.signedUser,
						postId: post._id,
					});
	
					let reposts = [];
					let originalPost;
					if (post.repostId) {
						originalPost = await this.postModel.findById(post.repostId).populate('userId', 'fullName email profileImage').select({createdAt: 1, updatedAt: 1}).exec();
					} else {
						reposts = await this.postModel.find({repostId: post._id, isDeleted: {$ne: true}}).populate('userId', 'fullName email profileImage').select({createdAt: 1, updatedAt: 1}).exec();
					}
			
					// Add likedByUser to the post object
					return {
						...post.toObject(),
						likedByUser: like ? true : false,  // If like exists, user has liked the post
						reposts,
						originalPost
					};
				})
			);
			return {posts: postsWithLikes, totalCount};
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting one post from the id */
	async getOnePost(id: string, signedUser: string): Promise<any> {
		try {
			const post =await this.postModel.findById(id).populate('userId', 'fullName walletAddress email profileImage').exec();
			const userLike = await this.likePostModel.findOne({userId: signedUser, postId: id});
			const postWithLike = {...post.toObject(), likedByUser: userLike ? true : false}
	
			/** Fetch comments for the post */
			const comments = await this.commentModel
			.find({ postId: id })
			.populate('userId', 'fullName walletAddress email profileImage') // Populate user details
			.populate({
					path: 'parentCommentId',
					select: 'content userId', // If you want parent comment details
			})
			.exec();
	
			/** Fetch reposters for the post */
			const reposters = await this.getReposters(id);
	
			return {postWithLike, comments, reposters};
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting user post */
	async getUserPost(userId: string): Promise<any> {
		return await this.postModel.find({isDeleted: false, userId}).populate('userId', 'fullName walletAddress email profileImage').sort({ updatedAt: -1 }).exec();
	}

	/** updating post from id */
	async updatePostPut(id: string, createPostDto: CreatePostDto): Promise<Post> {
		return await this.postModel.findOneAndUpdate({_id: id}, createPostDto);
	}

	/** deleteing post from id */
	async deletePost(id: string, userId: string): Promise<any> {
		try {
			const post = await this.postModel.findById(id);
			
			if (post.userId.toString() != userId) {
				throw new BadRequestException('you are not poster');
			}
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

	/** like a post */
	async likePost(postId: string, userId: string): Promise<any> {
		try {
			/** check if already liked */
			let userLike = await this.likePostModel.findOne({userId, postId});
			if (!userLike) { /** add new like to a post */
				userLike = new this.likePostModel({userId, postId});
				await userLike.save();
				/** increase the post like count */
				await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: 1 } });
				return true;
			} else { /** remove new like to a post */
				throw new BadRequestException('You already like this post');
			}
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting post likers */
	async getLikers(postId: string, signedUser: string): Promise<any> {
		try {
			return this.likePostModel.aggregate([
				{
					$match: { postId: new Types.ObjectId(postId) },
				},
				{
					$lookup: {
						from: 'users',
						localField: 'userId',
						foreignField: '_id',
						as: 'likerDetails',
					},
				},
				{
					$unwind: '$likerDetails',
				},
				{
					$lookup: {
						from: 'userfollows',
						let: { likerId: '$userId', loggedInUserId: new Types.ObjectId(signedUser) },
						pipeline: [
							{
								$match: {
									$expr: {
										$and: [
											{ $eq: ['$follower', '$$loggedInUserId'] },
											{ $eq: ['$following', '$$likerId'] },
										],
									},
								},
							},
						],
						as: 'isFollowed',
					},
				},
				{
					$addFields: {
						isFollowed: { $cond: { if: { $gt: [{ $size: '$isFollowed' }, 0] }, then: true, else: false } },
					},
				},
				{
					$project: {
						_id: 0,
						userId: '$likerDetails._id',
						fullName: '$likerDetails.fullName',
						email: '$likerDetails.email',
						walletAddress: '$likerDetails.walletAddress',
						profileImage: '$likerDetails.profileImage',
						isFollowed: 1,
					},
				},
			]).exec();
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId or signedUserId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** unlike a post */
	async unlikePost(postId: string, userId: string): Promise<any> {
		try {
			/** check if already liked */
			let userLike = await this.likePostModel.findOne({userId, postId});
			if (userLike) {
				await this.likePostModel.findOneAndDelete({userId, postId});
				await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: -1 } })
				return true;
			} else {
				throw new NotFoundException('Like relationship not found');
			}
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** repost a post */
	async createRepost(repostDto: RepostDto, userId: string): Promise<any> {
		// Check if the original post exists and is not deleted
		const originalPost = await this.postModel.findOne({
			_id: repostDto.postId,
			isDeleted: false,
		});

		/** check if original post is existed */
		if (!originalPost) {
			throw new NotFoundException('Original post not found or has been deleted');
		}

		/** Check if reposter is poster */
		if (originalPost.userId == userId) {
			throw new BadRequestException('Poster can not repost');
		}

		/** check if reposter reposted already */
		let repost = await this.postModel.findOne({
			repostId: repostDto.postId,
			repostType: repostDto.repostType,
			userId
		});
		if (repost) {
			if (repost.repostType == 'Instantly') {
				throw new BadRequestException('You have reposted this post Instantly')
			} else {
				throw new BadRequestException('You have reposted this post With your own thoughts')
			}
		}
		
		originalPost.repostedCount++;
		await originalPost.save();

		// Create a repost
		repost = new this.postModel({
			userId,
			content: originalPost.content,
			media: originalPost.media,
			repostId: repostDto.postId,
			repostType: repostDto.repostType,
			repostedThought: repostDto.repostedThought
		});
	
		return await repost.save();
	}

	async updateRepost(repostDto: RepostDto, userId: string):Promise<any> {
		const post = await this.postModel.findOne({ _id: repostDto.repostId });
		post.repostedThought = repostDto.repostedThought;
		return await post.save();
	}

	/** getting reposters */
	async getReposters(postId: string): Promise<any> {
		try {
			return await this.postModel
      .find({ repostId: postId })
      .populate('userId', 'fullName walletAddress email profileImage')
			.populate({
				path: 'repostId',
				populate: { path: 'userId', select: 'fullName walletAddress email profileImage' },
				select: {createdAt: 1, updatedAt: 1}
			})
      .exec();
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting external post */
	async getExternalPosts(pageNum: number, source: string) {
		try {
			if (source)
			return await this.externalPostModel.find(source ? {source} : {}).skip((pageNum - 1) * 20) 
			.limit(20) .sort({ date: -1 }).exec();
		} catch (e) {
			throw e;
		}
	}

	/** getting external post */
	async getRecentExternalPosts(source: string, length: number) {
		try {
			return await this.externalPostModel.find({source})
			.limit(length).sort({ date: -1 }).exec();
		} catch (e) {
			throw e;
		}
	}

  async getPostsSince(date: Date): Promise<Post[]> {
    return this.postModel.find({ updatedAt: { $gte: date }, repostId: null }).exec();
  }

	async getUserPostCount(userId: string) {
		const postCount = await this.postModel.countDocuments({userId, isDeleted: false});
		const commentCount = await this.commentModel.countDocuments({userId, isDeleted: false});
		return {postCount, commentCount};
	}
}
