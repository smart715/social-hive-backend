import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreatePostDto } from './dto/create-post.dto';
import { Post } from './interfaces/post.interface';
import { LikePost } from './interfaces/like.interface';

@Injectable()
export class PostsService {
	constructor(
		@InjectModel('Post') private readonly postModel: Model<Post>,
		@InjectModel('LikePost') private readonly likePostModel: Model<LikePost>,
	) { }

	/** creating post */
	async createPost(createPostDto: CreatePostDto, mediaUrls: string[], userId): Promise<Post> {
		const post = new this.postModel({userId, ...createPostDto, media: mediaUrls});
		await post.save();
		return post;
	}

	/** getting all posts */
	async getAllPosts(): Promise<any> {
		return await this.postModel.find({});
	}

	/** getting one post from the id */
	async getOnePost(id: string): Promise<Post> {
		return await this.postModel.findById(id);
	}

	/** updating post from id */
	async updatePostPut(id: string, createPostDto: CreatePostDto): Promise<Post> {
		return await this.postModel.findOneAndUpdate({_id: id}, createPostDto);
	}

	/** like a post */
	async likePost(postId: string, userId: string): Promise<any> {
		/** check if already liked */
		try {
			let userLike = await this.likePostModel.findOne({userId, postId});
			if (!userLike) { /** add new like to a post */
				userLike = new this.likePostModel({userId, postId});
				await userLike.save();
				/** increase the post like count */
				await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: 1 } });
				return true;
			} else { /** remove new like to a post */
				throw new Error('You already like this post');
			}
		} catch (e) {
			console.log(e)
			throw new Error('Could not like this post.');
		}
	}

	/** getting post likers */
	async getLikers(postId: string): Promise<any> {
		try {
			return await this.likePostModel
      .find({ postId })
      .populate('userId', 'fName lName walletAddress email')
      .exec();
		} catch (e) {
			console.log(e)
			throw new Error('Could not fetch likers.');
		}
	}

	/** unlike a post */
	async unlikePost(postId: string, userId: string): Promise<any> {
		/** check if already liked */
		try {
			let userLike = await this.likePostModel.findOne({userId, postId});
			if (userLike) {
				await this.likePostModel.findOneAndDelete({userId, postId});
				await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: -1 } })
				return true;
			} else {
				throw new NotFoundException('Like relationship not found');
			}
		} catch (e) {
			console.log(e)
			throw new Error('Could not like this post.');
		}
	}

	/** repost a post */
	async createRepost(postId: string, userId: string): Promise<any> {
		// Check if the original post exists and is not deleted
		const originalPost = await this.postModel.findOne({
			_id: postId,
			isDeleted: false,
		});
	
		if (!originalPost) {
		throw new NotFoundException('Original post not found or has been deleted');
		}
	
		// Create a repost
		const repost = new this.postModel({
			userId,
			title: originalPost.title,
			content: originalPost.content,
			media: originalPost.media,
			repostId: postId,
		});
	
		return await repost.save();
	}

	/** getting reposters */
	async getReposters(postId: string): Promise<any> {
		try {
			return await this.postModel
      .find({ repostId: postId })
      .populate('userId', 'fName lName walletAddress email')
      .exec();
		} catch (e) {
			console.log(e)
			throw new Error('Could not fetch reposters.');
		}
	}
}