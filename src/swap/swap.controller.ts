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

	/** getting 1inch available networks */
	@Get('networks')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Getting available networks'})
	@ApiOkResponse({})
	async networks() {
		return [
			{
				"name": "Ethereum",
				"chainId": 1,
				"rpc": ["https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID", "https://rpc.ankr.com/eth"],
				"logo": "https://cryptologos.cc/logos/ethereum-eth-logo.png"
			},
			{
				"name": "BNB Chain",
				"chainId": 56,
				"rpc": ["https://bsc-dataseed.binance.org/", "https://bsc-dataseed1.defibit.io/"],
				"logo": "https://cryptologos.cc/logos/binance-coin-bnb-logo.png"
			},
			{
				"name": "Polygon",
				"chainId": 137,
				"rpc": ["https://polygon-rpc.com/", "https://rpc-mainnet.maticvigil.com/"],
				"logo": "https://cryptologos.cc/logos/polygon-matic-logo.png"
			},
			{
				"name": "Gnosis Chain",
				"chainId": 100,
				"rpc": ["https://rpc.gnosischain.com/", "https://xdai-rpc.gateway.pokt.network/"],
				"logo": "https://cryptologos.cc/logos/xdai-xdai-logo.png"
			},
			{
				"name": "Avalanche",
				"chainId": 43114,
				"rpc": ["https://api.avax.network/ext/bc/C/rpc", "https://rpc.ankr.com/avalanche"],
				"logo": "https://cryptologos.cc/logos/avalanche-avax-logo.png"
			},
			{
				"name": "Fantom",
				"chainId": 250,
				"rpc": ["https://rpc.ftm.tools/", "https://rpcapi.fantom.network"],
				"logo": "https://cryptologos.cc/logos/fantom-ftm-logo.png"
			},
			{
				"name": "Aurora",
				"chainId": 1313161554,
				"rpc": ["https://mainnet.aurora.dev", "https://rpc.ankr.com/aurora"],
				"logo": "https://aurora.dev/assets/aurora-favicon.png"
			},
			{
				"name": "Klaytn (Kaia)",
				"chainId": 8217,
				"rpc": ["https://public-node-api.klaytnapi.com/v1/cypress", "https://klaytn-mainnet-rpc.allthatnode.com:8551"],
				"logo": "https://cryptologos.cc/logos/klaytn-klay-logo.png"
			},
			{
				"name": "Arbitrum",
				"chainId": 42161,
				"rpc": ["https://arb1.arbitrum.io/rpc", "https://rpc.ankr.com/arbitrum"],
				"logo": "https://cryptologos.cc/logos/arbitrum-arb-logo.png"
			},
			{
				"name": "Optimism",
				"chainId": 10,
				"rpc": ["https://mainnet.optimism.io/", "https://rpc.ankr.com/optimism"],
				"logo": "https://cryptologos.cc/logos/optimism-eth-logo.png"
			},
			{
				"name": "Base",
				"chainId": 8453,
				"rpc": ["https://mainnet.base.org"],
				"logo": "Custom logo needed"
			},
			{
				"name": "zkSync Era",
				"chainId": 324,
				"rpc": ["https://mainnet.era.zksync.io"],
				"logo": "https://zksync.io/images/favicon-32x32.png"
			}
		];		
	}

	/** getting top tokens */
	@Get('top-tokens')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({summary: 'Getting available networks'})
	@ApiOkResponse({})
	async topTokens() {
		return await this.swapService.topTokens();
	}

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

	/** getting tokens by search */
	@Get('search-token')
	@HttpCode(HttpStatus.OK)
	@ApiQuery({
		name: 'keyword',
    type: 'string',
    description: 'keywords',
    example: '',
    required: true,
  })
	@ApiOperation({summary: 'Getting tokens by keyword'})
	@ApiOkResponse({})
	async searchTokens(@Query() query: {keyword: string}) {
		return await this.swapService.searchTokens(query.keyword);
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
