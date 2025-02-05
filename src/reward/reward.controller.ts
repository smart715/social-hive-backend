import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Request, UseGuards } from '@nestjs/common';
import { RewardService } from './reward.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOperation, ApiParam } from '@nestjs/swagger';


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

	@Get('leaderboard')
	@HttpCode(HttpStatus.OK)
	async getLeaderboard() {
		return await this.rewardService.getLeaderboard();
	}
}
