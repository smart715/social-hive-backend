import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiHeader, ApiTags } from "@nestjs/swagger";
import { AdminPostsService } from "./admin.posts.service";
import { AuthGuard } from "@nestjs/passport";
import { AdminGuard } from "src/auth/guards/admin.guard";
import { GetListDto } from "src/users/admindto/get-list.dto";

@ApiTags('Admin Posts')
@Controller('admin/posts')
export class AdminPostsController {
	constructor(
			private readonly adminPostsService: AdminPostsService,
	) {}

	@Post('get-posts')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
			name: 'x-token',
			description: 'the token we need for auth.'
	})
	async getPosts(@Body() body: GetListDto) {
		return await this.adminPostsService.getPosts(body);
	}

	@Post('delete-post')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
			name: 'x-token',
			description: 'the token we need for auth.'
	})
	async deletePost(@Body() body: {postId: string}) {
		return await this.adminPostsService.deletePost(body.postId);
	}
}