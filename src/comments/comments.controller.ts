import { Body, Request, Controller, HttpCode, HttpStatus, Post, UseGuards, Get } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { ApiBearerAuth, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comments')
export class CommentsController {
	constructor(
		private readonly commentsService: CommentsService,
	) { }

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
}
