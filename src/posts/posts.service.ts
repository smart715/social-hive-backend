import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Post } from './interfaces/post.interface';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
    constructor(
        @InjectModel('Post') private readonly postModel: Model<Post>,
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
}
