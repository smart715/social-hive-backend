import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { RewardService } from './reward.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { SubmitClaimDto } from './dto/submitClaim.dto';


@Controller('reward')
export class RewardController {
	constructor(
		private readonly rewardService: RewardService,
	) { }

	@Get(':userId/reward-detail')
	@HttpCode(HttpStatus.OK)
	@ApiParam({name: 'userId', description: 'user id'})
  async getUserReward(@Param('userId') userId: string) {
    const totalReward = await this.rewardService.getUserTotalReward(userId);
    return { userId, totalReward };
  }

  @Post('get-signature')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Getting admin signature' })
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async getAdminSignature(@Request() req) {
    return await this.rewardService.getAdminSignature(req.user._id);
  }

	@Post('submit-claim')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiOperation({ summary: 'Getting admin signature' })
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async submitClaim(@Request() req, @Body() submitClaimDto: SubmitClaimDto) {
		return await this.rewardService.submitClaim(req.user._id, submitClaimDto);
	}

	@Get('leaderboard')
	@ApiQuery({
		name: 'pageNum',
    type: 'number',
    description: 'page number',
    example: '1',
    required: false,
  })
	@HttpCode(HttpStatus.OK)
	async getLeaderboard(@Query() query: {pageNum: number, pageSize: number}) {
		return await this.rewardService.getLeaderboard(query.pageNum, query.pageSize);
	}
}
