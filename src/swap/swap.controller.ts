import { Controller, HttpCode, HttpStatus, Post, UseGuards, Request, Body, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SwapService } from './swap.service';
import { AuthGuard } from '@nestjs/passport';
import { SwapDto } from './dto/swap.dto';
import { ApproveTrxnDto } from './dto/approveTrxn.dto';

@ApiTags('Swap')
@Controller('swap')
export class SwapController {
	constructor(
		private readonly swapService: SwapService,
	) { }

	/** getting tokens which are available for swap */
	@Get('tokens')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'chainId',
    type: 'string',
    description: 'The chain ID for which to fetch tokens',
    example: '1',
    required: true,
  })
	@ApiOperation({summary: 'Getting tokens'})
	@ApiOkResponse({})
	async tokens(@Query() query: {chainId: string}) {
		return await this.swapService.tokens(query.chainId);
	}

	/** getting price */
	@Post('check-allowance')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Checking allowance of token'})
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	@ApiOkResponse({})
	async checkAllowance(@Request() req, @Body() approveTrxnDto: ApproveTrxnDto) {
		return await this.swapService.checkAllowance(req.user.walletAddress, approveTrxnDto);
	}

	/** get approve transaction */
	@Post('get-approvetrxn')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getApproveTrxn(@Request() req, @Body() approveTrxnDto: ApproveTrxnDto) {
		return await this.swapService.getApproveTrxn(approveTrxnDto);
	}

	@Post('get-swaptrxn')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getSwapTrxn(@Request() req, @Body() swapDto: SwapDto) {
		
	}
}
