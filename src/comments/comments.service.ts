import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comment } from './schemas/comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Post } from 'src/posts/interfaces/post.interface';

@Injectable()
export class CommentsService {
  constructor(
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		@InjectModel('Post') private readonly postModel: Model<Post>,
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
	async getComments(postId: string): Promise<any> {
		return await this.commentModel.find({postId, isDeleted: false});
	}
}
