import { Injectable } from '@nestjs/common';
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
        let userLike = await this.likePostModel.findOne({userId, postId});
        if (!userLike) { /** add new like to a post */
            userLike = new this.likePostModel({userId, postId});
            await userLike.save();
            /** increase the post like count */
            await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: 1 } })
        } else { /** remove new like to a post */
            await this.postModel.findOneAndDelete({ _id: postId });
            await this.postModel.findOneAndUpdate({_id: postId}, { $inc: { likesCount: -1 } })
        }
    }
}
