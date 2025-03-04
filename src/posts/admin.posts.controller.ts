import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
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

	@Get('get-total-info')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getTotalInfo() {
		return await this.adminPostsService.getTotalInfo();
	}

	@Get('get-userchart-data')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getUserChartData(@Query() body: {type: string}) {
		return await this.adminPostsService.getUserChartData(body.type);
	}

	@Get('get-postchart-data')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getPostChartData(@Query() body: {type: string}) {
		return await this.adminPostsService.getPostChartData(body.type);
	}

	@Get('get-popular-posts')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getPopularPosts() {
		return await this.adminPostsService.getTopPosts();
	}

	@Get('get-recent-posts')
	@UseGuards(AuthGuard('jwt'), AdminGuard)
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getRecentPosts() {
		return await this.adminPostsService.getRecentPosts();
	}
}

