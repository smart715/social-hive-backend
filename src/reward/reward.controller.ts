import { Controller, Get, HttpCode, HttpStatus, Param, Request, UseGuards } from '@nestjs/common';
import { RewardService } from './reward.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiHeader, ApiParam } from '@nestjs/swagger';

@Controller('reward')
export class RewardController {
    constructor(
		private readonly rewardService: RewardService,
	) { }

	@Get(':userId')
	@HttpCode(HttpStatus.OK)
	@ApiParam({name: 'userId', description: 'user id'})
  async getUserReward(@Param('userId') userId: string) {
    const totalReward = await this.rewardService.getUserTotalReward(userId);
    return { userId, totalReward };
  }
}
