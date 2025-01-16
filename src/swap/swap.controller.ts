import { Controller, HttpCode, HttpStatus, Post, UseGuards, Request, Body, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SwapService } from './swap.service';
import { AuthGuard } from '@nestjs/passport';
import { SwapDto } from './dto/swap.dto';
import { ApproveTrxnDto } from './dto/approveTrxn.dto';
import { networks } from './swap.constant';

@ApiTags('Swap')
@Controller('swap')
export class SwapController {
	private readonly networklist = networks;
	constructor(
		private readonly swapService: SwapService,
	) { }

	/** getting 1inch available networks */
	@Get('networks')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Getting available networks'})
	@ApiOkResponse({})
	async networks() {
		return this.networklist;		
	}

	/** getting top tokens */
	@Get('top-tokens')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Getting available networks'})
	@ApiQuery({
		name: 'chainId',
    type: 'string',
    description: 'The chain ID for which to fetch tokens',
    example: '1',
    required: false,
  })
	@ApiOkResponse({})
	async topTokens(@Query() query: {chainId: string}) {
		return await this.swapService.topTokens(query.chainId);
	}

	/** getting tokens which are available for swap */
	@Get('tokens')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'chainId',
    type: 'string',
    description: 'The chain ID for which to fetch tokens',
    example: '1',
    required: false,
  })
	@ApiQuery({
		name: 'query',
		type: 'string',
		description: 'The keyword to search for tokens by symbol or name',
		example: 'ETH',
		required: false, // Set to false if this query parameter is optional
	})
	@ApiOperation({summary: 'Getting tokens'})
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	@ApiOkResponse({})
	async tokens(@Request() req, @Query() query: {chainId: string, query: string}) {
		return await this.swapService.tokens(query.chainId, query.query, req.user.walletAddress);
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

	/** getting balance and price */
	@Post('balance')
	@HttpCode(HttpStatus.OK)
	@ApiBody({
		description: 'Getting balance',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        chainId: { type: 'string', example: '' },
      }
    }
  })
	@ApiOperation({summary: 'getting price and balance of a chainid tokens'})
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getBalance(@Request() req, @Body() body: {chainId: string}) {
		return await this.swapService.getBalance(req.user.walletAddress, body.chainId);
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
