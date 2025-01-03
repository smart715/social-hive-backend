import { Body, Request, Controller, HttpCode, HttpStatus, Post, UseGuards, Get, Param, Query } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CreateCommentDto } from './dto/create-comment.dto';
import { SignedUserDto } from 'src/users/dto/signed-user.dto';

@Controller('comments')
export class CommentsController {
	constructor(
		private readonly commentsService: CommentsService,
	) { }

	/** add comment to a post */
	@Post()
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Add a comment to a post' })
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async addComment(
		@Body() createCommentDto: CreateCommentDto,
		@Request() req,
	) {
		return this.commentsService.addComment(createCommentDto, req.user._id);
	}

	/** like comment */
	@Post(':commentId/like')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Like a comment' })
	@ApiParam({name: 'commentId', description: 'id of comment'})
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async likeComment(@Param() params, @Request() req) {
		return await this.commentsService.likeComment(params.commentId, req.user._id);
	}

	/** getting likers */
	@Get(':commentId/likers')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'getting a comment likers' })
	@ApiParam({name: 'commentId', description: 'id of comment'})
	async likers(@Param() params, @Query() signedUserDto: SignedUserDto) {
		return await this.commentsService.getLikers(params.commentId, signedUserDto.signedUser);
	}

	/** unlike comment */
	@Post(':commentId/unlike')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'unLike a comment' })
	@ApiParam({name: 'commentId', description: 'id of comment'})
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async unlikeComment(@Param() params, @Request() req) {
		return await this.commentsService.unlikeComment(params.commentId, req.user._id);
	}
}
