import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comment } from './schemas/comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Post } from 'src/posts/interfaces/post.interface';
import { CommentLike } from './schemas/comment-like.schema';

@Injectable()
export class CommentsService {
  constructor(
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		@InjectModel('CommentLike') private readonly commentLikeModel: Model<CommentLike>,
		@InjectModel('Post') private readonly postModel: Model<Post>,
		@InjectModel('UserFollow') private readonly userFollowModel: Model<Post>,
	) { }

	/** add comment */
	async addComment(createCommentDto: CreateCommentDto, userId: string): Promise<any> {
		try {
			const comment = new this.commentModel({...createCommentDto, userId});
			await comment.save();
			await this.postModel.findOneAndUpdate({_id: createCommentDto.postId}, { $inc: { commentsCount: 1 } });
			return comment;
		} catch (e) {
			console.log(e)
			throw Error("Server Error");
		}
	}

	/** get comments */
	async getComments(postId: string, signedUser: string): Promise<any> {
		try {
			// Fetch all comments for the given postId
			const comments = await this.commentModel
				.find({ postId, isDeleted: false })
				.populate('userId', 'fullName email walletAddress profileImage')
				.exec();
	
			const commentsWithLiked = await Promise.all(
				comments.map(async (comment) => {
					// Check if the user has followed this user
					const commentLike = await this.commentLikeModel.findOne({
						userId: signedUser,
						commentId: comment._id
					});
			
					// Add isFollowed to the comment object
					return {
						...comment.toObject(),
						likedByUser: commentLike ? true : false,  
					};
				})
			);
			console.log(commentsWithLiked)
			// Transform the flat list of comments into a nested structure
			const commentMap = new Map();
	
			// Group comments by their IDs
			commentsWithLiked.forEach(comment => {
				commentMap.set(comment._id.toString(), { ...comment, replies: [] });
			});
			const nestedComments = [];
	
			commentsWithLiked.forEach(comment => {
					const parentCommentId = comment.parentCommentId?.toString();
	
					if (parentCommentId && commentMap.has(parentCommentId)) {
							// Add the comment as a reply to its parent
							commentMap.get(parentCommentId).replies.push(commentMap.get(comment._id.toString()));
					} else {
							// It's a top-level comment
							nestedComments.push(commentMap.get(comment._id.toString()));
					}
			});
	
			return nestedComments;
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid postId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** like comment */
	async likeComment(commentId: string, userId: string): Promise<any> {
		try {
			let userLike = await this.commentLikeModel.findOne({userId, commentId});
			if (!userLike) { /** add new like to a comment */
				userLike = new this.commentLikeModel({userId, commentId});
				await userLike.save();
				/** increase the comment like count */
				await this.commentModel.findOneAndUpdate({_id: commentId}, { $inc: { likesCount: 1 } });
				return true;
			} else { /** remove new like to a comment */
				throw new BadRequestException('You already like this comment');
			}
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid commentId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** getting post likers */
	async getLikers(commentId: string, signedUser: string): Promise<any> {
		try {
			const likers = await this.commentLikeModel
      .find({ commentId })
      .populate('userId', 'fullName walletAddress email profileImage')
      .exec();
			const likersWithFollowed = await Promise.all(
        likers.map(async (liker) => {
          // Check if the user has followed this user
          const follow = await this.userFollowModel.findOne({
            following: liker.userId,
            follower: signedUser,
          });
      
          // Add isFollowed to the liker object
          return {
            ...liker.toObject(),
            isFollowed: follow ? true : false,
          };
        })
      );
			return likersWithFollowed;
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid commentId or signedUserId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}

	/** unlike comment */
	async unlikeComment(commentId: string, userId: string): Promise<any> {
		try {
			/** check if already liked */
			let userLike = await this.commentLikeModel.findOne({userId, commentId});
			if (userLike) {
				await this.commentLikeModel.findOneAndDelete({userId, commentId});
				await this.commentModel.findOneAndUpdate({_id: commentId}, { $inc: { likesCount: -1 } })
				return true;
			} else {
				throw new NotFoundException('Like relationship not found');
			}
		} catch (error) {
			if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid commentId format. Please provide a valid ObjectId.');
      }
      throw error;
		}
	}
}
