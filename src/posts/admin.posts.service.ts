import { BadRequestException, Injectable } from "@nestjs/common";
import { Model } from "mongoose";
import { LikePost } from "./interfaces/like.interface";
import { Post } from "./interfaces/post.interface";
import { UserFollow } from "src/users/schemas/user-follow.schema";
import { ExternalPost } from "./schemas/externalPost.schema";
import { InjectModel } from "@nestjs/mongoose";
import { GetListDto } from "src/users/admindto/get-list.dto";

@Injectable()
export class AdminPostsService {
	constructor(
		@InjectModel('Post') private readonly postModel: Model<Post>,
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
}