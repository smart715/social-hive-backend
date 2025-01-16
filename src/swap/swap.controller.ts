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
				"logo": "https://app.1inch.io/assets/images/network-logos/ethereum.svg"
			},
			{
				"name": "BNB Chain",
				"chainId": 56,
				"rpc": ["https://bsc-dataseed.binance.org/", "https://bsc-dataseed1.defibit.io/"],
				"logo": "https://app.1inch.io/assets/images/network-logos/bsc_2.svg"
			},
			{
				"name": "Polygon",
				"chainId": 137,
				"rpc": ["https://polygon-rpc.com/", "https://rpc-mainnet.maticvigil.com/"],
				"logo": "https://app.1inch.io/assets/images/network-logos/polygon_1.svg"
			},
			{
				"name": "Gnosis Chain",
				"chainId": 100,
				"rpc": ["https://rpc.gnosischain.com/", "https://xdai-rpc.gateway.pokt.network/"],
				"logo": "https://app.1inch.io/assets/images/network-logos/gnosis.svg"
			},
			{
				"name": "Avalanche",
				"chainId": 43114,
				"rpc": ["https://api.avax.network/ext/bc/C/rpc", "https://rpc.ankr.com/avalanche"],
				"logo": "https://app.1inch.io/assets/images/network-logos/avalanche.svg"
			},
			{
				"name": "Fantom",
				"chainId": 250,
				"rpc": ["https://rpc.ftm.tools/", "https://rpcapi.fantom.network"],
				"logo": "https://app.1inch.io/assets/images/network-logos/fantom.svg"
			},
			{
				"name": "Aurora",
				"chainId": 1313161554,
				"rpc": ["https://mainnet.aurora.dev", "https://rpc.ankr.com/aurora"],
				"logo": "https://app.1inch.io/assets/images/network-logos/aurora.svg"
			},
			{
				"name": "Klaytn (Kaia)",
				"chainId": 8217,
				"rpc": ["https://public-node-api.klaytnapi.com/v1/cypress", "https://klaytn-mainnet-rpc.allthatnode.com:8551"],
				"logo": "https://app.1inch.io/assets/images/network-logos/kaia.svg"
			},
			{
				"name": "Arbitrum",
				"chainId": 42161,
				"rpc": ["https://arb1.arbitrum.io/rpc", "https://rpc.ankr.com/arbitrum"],
				"logo": "https://app.1inch.io/assets/images/network-logos/arbitrum_2.svg"
			},
			{
				"name": "Optimism",
				"chainId": 10,
				"rpc": ["https://mainnet.optimism.io/", "https://rpc.ankr.com/optimism"],
				"logo": "https://app.1inch.io/assets/images/network-logos/optimism.svg"
			},
			{
				"name": "Base",
				"chainId": 8453,
				"rpc": ["https://mainnet.base.org"],
				"logo": "https://app.1inch.io/assets/images/network-logos/base.svg"
			},
			{
				"name": "zkSync Era",
				"chainId": 324,
				"rpc": ["https://mainnet.era.zksync.io"],
				"logo": "https://app.1inch.io/assets/images/network-logos/zksync-era.svg"
			}
		];		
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
