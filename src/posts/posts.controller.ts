import { Controller, Get, Post, Put, Delete, Body, Request, Param, HttpCode, HttpStatus, UseGuards, UseInterceptors, BadRequestException, UploadedFiles, Query } from '@nestjs/common';
import {
    ApiCreatedResponse,
    ApiOkResponse,
    ApiTags,
    ApiBearerAuth,
    ApiHeader,
    ApiOperation,
    ApiParam,
    ApiConsumes,
    ApiBody,
	ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Service } from './s3.service';
import { CommentsService } from 'src/comments/comments.service';
import { RepostDto } from './dto/repost.dto';
import { GetPostDto } from './dto/get-post.dto';
import { SignedUserDto } from 'src/users/dto/signed-user.dto';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
	constructor(
		private readonly postsService: PostsService,
		private readonly commentsService: CommentsService,
		private readonly s3Service: S3Service
	) { }

	/** get all post api */
	@Get()
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Get All posts',})
	@ApiOkResponse({})
	async getAllPosts(@Query() getPostDto: GetPostDto) {
		return await this.postsService.getAllPosts(getPostDto);
	}

	/** get one post from id */
	@Get(':id')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({summary: 'Get One post',})
	@ApiParam({name: 'id', description: 'id of post'})
	@ApiOkResponse({})
	async getOnePost(@Param() params, @Query() signedUserDto: SignedUserDto) {
		return await this.postsService.getOnePost(params.id, signedUserDto.signedUser);
	}

	/** creating post */
	@Post()
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Create a post with optional media' })
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		description: 'Create post payload with media upload',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
				content: { type: 'string', example: 'Content example ...' },
				media: {
					type: 'array',
					items: {
						type: 'string',
						format: 'binary',
					},
				},
			},
		},
	})
	@UseInterceptors(
		FilesInterceptor('media', 10, {
			fileFilter: (req, file, cb) => {
				/** allowed media types */
				const allowedMimeTypes = [
					'image/png',
					'image/jpeg',
					'image/jpg',
					'image/gif',
					'video/mp4',
				];
				if (!allowedMimeTypes.includes(file.mimetype)) {
					return cb(new BadRequestException('Unsupported file type'), false);
				}
				cb(null, true);
			},
			/** set the maximum size is 5G */
			limits: {
				fileSize: 5 * 1024 * 1024 * 1024, // 5 GB for videos
			},
		}),
	)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async createPost(
			@Body() createPostDto: CreatePostDto,
			@UploadedFiles() mediaFiles: Express.Multer.File[],
			@Request() req,
	) {
		const mediaUrls: string[] = [];
		for (const media of mediaFiles) {
			
			const isImage = media.mimetype.startsWith('image/');
			if (isImage) {
				/** the maximum size is 8MB for image */
				if (media.size > 8 * 1024 * 1024) {
					throw new BadRequestException('Image size must be smaller than 8 MB.');
				}
				// Validate image dimensions
				// await this.s3Service.validateImageDimensions(media.buffer);
			}
	
			const isVideo = media.mimetype.startsWith('video/');
			if (isVideo) {
				/** the minimum size is 75KB */
				if (media.size < 75 * 1024) {
					throw new BadRequestException('Video size must be at least 75 KB.');
				}
	
				/** Validate duration */
				const videoDuration = await this.s3Service.getVideoDuration(media);
				/** check video duration between 3s to 15mins */
				if (videoDuration < 3 || videoDuration > 900) {
					throw new BadRequestException(
						`Video duration must be between 3 seconds and 15 minutes. Your video duration is ${videoDuration} seconds.`,
					);
				}
			}
			/** Upload the file to S3 */ 
			const mediaUrl = await this.s3Service.uploadFileToS3(media);
			// this.compressImage(media).catch((err) => console.error('Compressiong Image Task Error:', err));
			mediaUrls.push(mediaUrl);
		}

		/** save post into database */ 
		const newPost = await this.postsService.createPost({
			content: createPostDto.content
		}, mediaUrls, req.user._id)

		return {
			message: 'Post created',
			data: newPost,
		};
	}

	/** updating post */
	@Put(':postId/update')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Create a post with optional media' })
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		description: 'Create post payload with media upload',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
				content: { type: 'string', example: 'Content example ...' },
				media: {
					type: 'array',
					items: {
						type: 'string',
						format: 'binary',
					},
				},
			},
		},
	})
	@UseInterceptors(
		FilesInterceptor('media', 10, {
			fileFilter: (req, file, cb) => {
				/** allowed media types */
				const allowedMimeTypes = [
					'image/png',
					'image/jpeg',
					'image/jpg',
					'image/gif',
					'video/mp4',
				];
				if (!allowedMimeTypes.includes(file.mimetype)) {
					return cb(new BadRequestException('Unsupported file type'), false);
				}
				cb(null, true);
			},
			/** set the maximum size is 5G */
			limits: {
				fileSize: 5 * 1024 * 1024 * 1024, // 5 GB for videos
			},
		}),
	)
	@ApiParam({name: 'postId', description: 'id of post'})
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async updatePost(
		@Param() params,
		@Body() createPostDto: CreatePostDto,
		@UploadedFiles() mediaFiles: Express.Multer.File[],
		@Request() req,
	) {
		const mediaUrls: string[] = [];
		for (const media of mediaFiles) {
			const isImage = media.mimetype.startsWith('image/');
			if (isImage) {
				/** the maximum size is 8MB for image */
				if (media.size > 8 * 1024 * 1024) {
					throw new BadRequestException('Image size must be smaller than 8 MB.');
				}
				// Validate image dimensions
				// await this.s3Service.validateImageDimensions(media.buffer);
			}
	
			const isVideo = media.mimetype.startsWith('video/');
			if (isVideo) {
				/** the minimum size is 75KB */
				if (media.size < 75 * 1024) {
					throw new BadRequestException('Video size must be at least 75 KB.');
				}
	
				/** Validate duration */
				const videoDuration = await this.s3Service.getVideoDuration(media);
				/** check video duration between 3s to 15mins */
				if (videoDuration < 3 || videoDuration > 900) {
					throw new BadRequestException(
						`Video duration must be between 3 seconds and 15 minutes. Your video duration is ${videoDuration} seconds.`,
					);
				}
			}
			/** Upload the file to S3 */ 
			const mediaUrl = await this.s3Service.uploadFileToS3(media);
			mediaUrls.push(mediaUrl);
		}

		/** save post into database */ 
		const newPost = await this.postsService.updatePost(params.postId, createPostDto, mediaUrls, req.user._id)

		return {
			message: 'Post created',
			data: newPost,
		};
	}

	

	/** delete post */
	@Delete(':postId/delete')
	@HttpCode(HttpStatus.OK)
	@ApiParam({name: 'postId', description: 'id of post'})
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async deletePost(@Param() params, @Request() req) {
		return await this.postsService.deletePost(params.postId, req.user._id);
	}

	/** like post */
	@Post(':postId/like')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Like a post' })
	@ApiParam({name: 'postId', description: 'id of post'})
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async likePost(@Param() params, @Request() req) {
		return await this.postsService.likePost(params.postId, req.user._id);
	}

	/** getting likers */
	@Get(':postId/likers')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'getting a post likers' })
	@ApiParam({name: 'postId', description: 'id of post'})
	async likers(@Param() params, @Query() query: SignedUserDto) {
		return await this.postsService.getLikers(params.postId, query.signedUser);
	}

	/** unlike post */
	@Post(':postId/unlike')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Unlike a post' })
	@ApiParam({name: 'postId', description: 'id of post'})
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async unlikePost(@Param() params, @Request() req) {
		return await this.postsService.unlikePost(params.postId, req.user._id);
	}

	/** repost */
	@Post('repost')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Repost a post' })
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async createRepost(@Body() repostDto: RepostDto, @Request() req) {
		return await this.postsService.createRepost(repostDto, req.user._id);
	}

	@Put(':postId/update-repost')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Update a repost with thoughts' })
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async updateRepost(@Body() repostDto: RepostDto, @Request() req) {
		return await this.postsService.updateRepost(repostDto, req.user._id);
	}

	/** getting all users reposting this post */
	@Get(':postId/reposters')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'getting a posters' })
	@ApiParam({name: 'postId', description: 'id of post'})
	async reposters(@Param() params) {
		return await this.postsService.getReposters(params.postId);
	}

	/** getting all comments */
	@Get(':postId/comments')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Get All Comments' })
	@ApiParam({name: 'postId', description: 'id of post'})
	async getComments(@Param() params, @Query() body: SignedUserDto) {
		return await this.commentsService.getComments(params.postId, body.signedUser);
	}

	@Post('get-external-posts')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'pageNum',
    type: 'number',
    description: 'page number',
    example: '1',
    required: false,
  })
	@ApiQuery({
		name: 'source',
    type: 'string',
    description: 'news source',
    example: '1',
    required: false,
  })
	async getExternalPosts(@Query() query: {pageNum: number, source: string}) {
		return await this.postsService.getExternalPosts(query.pageNum, query.source);
	}

	@Post('get-recent-external-posts')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'source',
    type: 'string',
    description: 'news source',
    example: '1',
    required: false,
  })
	@ApiQuery({
		name: 'length',
    type: 'number',
    description: 'length',
    example: '1',
    required: false,
  })
	async getRecentExternalPosts(@Query() query: {source: string, length: number}) {
		return await this.postsService.getRecentExternalPosts(query.source, query.length);
	}

	private async compressImage(media): Promise<void> {
		console.log('Background task started...');
		
		// Simulate a long-running process
		await new Promise((resolve) => setTimeout(resolve, 5000));

		console.log('Background task completed!');
	}

	
}
