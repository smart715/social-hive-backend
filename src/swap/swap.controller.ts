import { Controller, HttpCode, HttpStatus, Post, UseGuards, Request, Body, Get, Query, Param, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiHeader, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SwapService } from './swap.service';
import { AuthGuard } from '@nestjs/passport';
import { SwapDto } from './dto/swap.dto';
import { ApproveTrxnDto } from './dto/approveTrxn.dto';
import { networks } from './swap.constant';
import { ReceiveQuoteDto } from './dto/receiveQuote.dto';
import { SubmitOrderDto } from './dto/submitOrderDto';
import { SingleGetSwapTrxnDto } from './dto/getSwapTrxn.dto';
import { validateWalletAddress } from 'src/utils';
import { SubmitSwapHistory } from './dto/submitSwapHistory.dto';
import { GetSwapHistoryDto } from './dto/getSwapHistory.dto';
import { GetChartDataDto } from './dto/getChartData.dto';
import { GetLimitOrderDto } from './dto/getLimitOrder.dto';
import { GetValueChartDataDto } from './dto/getValueChartData.dto';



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
		return await this.swapService.getNetworks();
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
    type: 'number',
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
	async tokens(@Request() req, @Query() query: {chainId: number, query: string}) {
		return await this.swapService.tokens(query.chainId, query.query, req.user.walletAddress);
	}

	/** get spender address */
	@Get('get-spender')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'chainId',
    type: 'string',
    description: 'The chain ID for which to fetch tokens',
    example: '1',
    required: false,
  })
	@ApiOperation({summary: 'getting spender'})
	async getSpender(@Query() query: {chainId: string}) {
		return await this.swapService.getSpenders(query.chainId);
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
		if (!req.user.walletAddress || req.user.walletAddress == '') {
			throw new BadRequestException('User need to login by wallet');
		}
		return await this.swapService.checkAllowance(req.user.walletAddress, approveTrxnDto);
	}

	/** getting balance and price */
	@Post('get-price')
	@HttpCode(HttpStatus.OK)
	@ApiBody({
		description: 'Getting balance',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        chainId: { type: 'string', example: '' },
        tokens: {
					type: 'array',
					items: { type: 'string' },
					example: [''], // Example array for tokens
				},
      }
    }
  })
	@ApiOperation({summary: 'getting price and balance of a chainid tokens'})
	async getPrice(@Body() body: {chainId: string, tokens: [string]}) {
		return await this.swapService.getTokensPrice(body.chainId, body.tokens);
	}

	@Get('get-allowance-balances')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getBalances(@Request() req, @Query() query: {chainId: string}) {
		if(!req.user.walletAddress) return null;
		return await this.swapService.getBalance(req.user.walletAddress, query.chainId);
	}

	/** getting dst token price and balance */
	@Post('receive-quote')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async receiveQuote(@Request() req, @Body() receiveQuoteDto: ReceiveQuoteDto) {
		return await this.swapService.receiveQuote(req.user.walletAddress, receiveQuoteDto)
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

	/** get signData for cross chain swap */
	@Post('create-order')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async createOrder(@Request() req, @Body() createOrderDto: ReceiveQuoteDto) {
		return await this.swapService.createOrder(req.user.walletAddress, createOrderDto);
	}

	/** get signData for cross chain swap */
	@Post('submit-order')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async submitOrder(@Request() req, @Body() submitOrderDto: SubmitOrderDto) {
		return await this.swapService.submitOrder(req.user.walletAddress, submitOrderDto, req.user._id);
	}

	/** check secret filling */
	@Post('ready-to-accept-secret-fills/:orderHash')
	@ApiParam({name: 'orderHash', description: 'Order Hash'})
	@HttpCode(HttpStatus.OK)
	async readyToAcceptSecretFills(@Param() params) {
		return await this.swapService.readyToAcceptSecretFills(params.orderHash);
	}

	@Post('submit-secret/:orderHash/:idx')
	@ApiParam({name: 'orderHash', description: 'Order Hash'})
	@ApiParam({name: 'idx', description: 'index'})
	@HttpCode(HttpStatus.OK)
	async submitSecret(
		@Param('orderHash') orderHash: string, 
    	@Param('idx') idx: number
	) {
		return await this.swapService.submitSecret(orderHash, idx);
	}
	
	/** single chain swap */
	@Post('/single/get-swap-trxn')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async singleGetSwapTrxn(@Request() req, @Body() singleGetSwapTrxnDto: SingleGetSwapTrxnDto) {
		return await this.swapService.singleGetSwapTrxn(singleGetSwapTrxnDto, req.user.walletAddress);
	}

	@Post('/single/submit-swap-history')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async submitSwapHistory(@Request() req, @Body() body: SubmitSwapHistory) {
		return await this.swapService.submitSwapHistory(req.user._id, body);
	}


	/** getting wallet's transaction histories */
	@Post(':walletAddress/trxns')
	@ApiParam({name: 'walletAddress', description: 'wallet address'})
	async getWalletTrxns(@Param('walletAddress') walletAddress: string, @Body() getSwapHistoryDto: GetSwapHistoryDto) {
		validateWalletAddress(walletAddress);
		return await this.swapService.getWalletTrxns(walletAddress, getSwapHistoryDto);
	}

	/** getting limit swap chart data */
	@Post('/get-chart-data')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getChartData(@Request() req, @Body() body: GetChartDataDto) {
		return await this.swapService.getChartData(req.user._id, body);
	}

	/**	getting limit order data */
	@Post('/get-limit-order-data')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getLimitOrderData(@Request() req, @Body() body: GetLimitOrderDto) {
		return await this.swapService.getLimitOrderData(req.user.walletAddress, body);
	}

	@Post('/submit-limit-order')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async submitLimitOrder(@Request() req, @Body() body) {
		return await this.swapService.submitLimitOrder(req.user.walletAddress, body);
	}

	@Get('/get-limit-order-list')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getLimitOrderList(@Request() req, @Query() query: {chainId: number, statuses: string}) {
		return await this.swapService.getLimitOrderList(req.user.walletAddress, query);
	}

	/** getting limit swap chart data */
	@Post('/get-value-chart-data')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async getValueChartData(@Request() req, @Body() body: GetValueChartDataDto) {
		return await this.swapService.getValueChartData(req.user.walletAddress, body);
	}

	/** getting limit swap chart data */
	@Post('/get-14day-volumn')
	@HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
	@ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
	async get14DayVolume(@Request() req) {
		return await this.swapService.get14DayVolume(req.user.walletAddress);
	}
}
