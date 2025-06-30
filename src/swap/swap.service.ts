import {
	HashLock,
	OrderStatus,
	PresetEnum,
	SDK
} from '@1inch/cross-chain-sdk';
import { Address, getLimitOrderV4Domain, LimitOrder, MakerTraits } from "@1inch/limit-order-sdk";
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import axios from 'axios';
import { Model } from 'mongoose';
import { randomBytes } from 'node:crypto';
import { TasksService } from 'src/tasks/tasks.service';
import { delay, isNativeToken } from 'src/utils';
import { ApproveTrxnDto } from './dto/approveTrxn.dto';
import { GetChartDataDto } from './dto/getChartData.dto';
import { GetLimitOrderDto } from './dto/getLimitOrder.dto';
import { GetSwapHistoryDto } from './dto/getSwapHistory.dto';
import { SingleGetSwapTrxnDto } from './dto/getSwapTrxn.dto';
import { GetValueChartDataDto } from './dto/getValueChartData.dto';
import { ReceiveQuoteDto } from './dto/receiveQuote.dto';
import { SubmitOrderDto } from './dto/submitOrderDto';
import { SubmitSwapHistory } from './dto/submitSwapHistory.dto';
import { Order } from './schemas/order.schema';
import { Spender } from './schemas/spender.schema';
import { SwapHistory } from './schemas/swapHistory.schema';
import { Token } from './schemas/token.schema';
import { networks, topTokens, WRAPPED_NATIVE_TOKENS } from './swap.constant';

@Injectable()
export class SwapService {
	private readonly header = {
		headers: {
			Authorization: `Bearer ${process.env.INCH_API_KEY}`,
			accept: "application/json"
		},
		params: {},
		paramsSerializer: {
			indexes: null
		}
	};
	private readonly topTokenList = topTokens;
	private readonly sdk = new SDK({
    url: 'https://api.1inch.dev/fusion-plus',
    authKey: process.env.INCH_API_KEY,
	})  

	constructor(
		@InjectModel('Token') private readonly tokenModel: Model<Token>,
		@InjectModel('Spender') private readonly spenderModel: Model<Spender>,
		@InjectModel('Order') private readonly orderModel: Model<Order>,
		@InjectModel('SwapHistory') private readonly swapHistoryModel: Model<SwapHistory>,
		@Inject(forwardRef(() => TasksService))
	  private readonly tasksService: TasksService,
	) {}

	async getNetworks() {
		const data = []
		for(let i = 0; i < networks.length; i++) {
			const spender = await this.spenderModel.findOne({chainId: networks[i].chainId});
			data.push({...networks[i], spender: spender.address});
		}
		return data;
	}

	/** getting tokens which are available for swap */
	async tokens(chainId: number, query: string, walletAddress: string) {
		let queryStr: any = {};
		if (chainId && query && typeof query === 'string') {
			queryStr.$and = [
				{ chainId }, // Add chainId condition
				{
					$or: [
						{ symbol: { $regex: query, $options: 'i' } }, // Case-insensitive search for `symbol`
						{ name: { $regex: query, $options: 'i' } },   // Case-insensitive search for `name`
					],
				},
			];
		} else if (chainId) {
			// If only chainId exists, use it directly
			queryStr.chainId = chainId;
		} else if (query && typeof query === 'string') {
			// If only query exists, use the `$or` condition
			queryStr.$or = [
				{ symbol: { $regex: query, $options: 'i' } },
				{ name: { $regex: query, $options: 'i' } },
			];
		}
		const chainTokenList = await this.tokenModel.find(queryStr).exec();
		
		if (chainTokenList.length > 0) {
			/** getting balance and price for tokens */
			// const balanceUrl = `${process.env.INCH_BALANCE_API_URL}${chainId}/balances/${walletAddress}`;
			const priceUrl = `${process.env.INCH_PRICE_API_URL}${chainId}`;
			// const {data: balances} = await axios.get(balanceUrl, this.header);
			// await delay(1000);
			// const {data: prices} = await axios.get(priceUrl, this.header);
			const updatedChainTokenList = chainTokenList.map(token => {
				// const balance = balances[token.address] || "0";
				// const price = prices[token.address] || "0";
				return {
					address: token.address,
					chainId: token.chainId,
					decimals: token.decimals,
					logoURI: token.logoURI,
					name: token.name,
					symbol: token.symbol,
					// balance,
					// price,
				};
			});
			return updatedChainTokenList;
		} else {
			const url = this.apiRequestUrl(chainId, '/tokens', '');
			try {
				const res = await axios.get(url, this.header);
				const tokens = res.data.tokens;
				/** saving tokens in database */
				const tokenDocuments = [];
				for (const address in tokens) {
					if (Object.hasOwnProperty.call(tokens, address)) {
						const tokenData = tokens[address];
			
						tokenDocuments.push({
							...tokenData,
							chainId, // Assuming chainId is defined elsewhere
							address, // Explicitly saving the address from the key
						});
					}
				}
				if (tokenDocuments.length > 0) {
					await this.tokenModel.insertMany(tokenDocuments);
				}
				const chainTokenList = await this.tokenModel.find({chainId});
				return chainTokenList;
			} catch (e) {
				console.log(e)
				if (e.message) 
					throw new BadRequestException(e.message);
				else
					throw new Error('server failed');
			}
		}
	}

	/** getting top tokens */
	async topTokens(chainId: string) {
		const topTokensSymbol = this.topTokenList.filter(item => item.chainId == chainId);

		const orConditions = topTokensSymbol.map(token => ({
			chainId: token.chainId,
			symbol: token.symbol,
		}));
	
		// Query the database using the $or operator to match chainId and symbol
		const topTokens = await this.tokenModel.find({
			$or: orConditions,
		}).select({chainId: 1, address: 1, symbol: 1, decimals: 1, name: 1, logoURI: 1}).exec();
		return topTokens;
	}

	/** get spenders */
	async getSpenders(chainId: string) {
		let spender = await this.spenderModel.findOne({chainId});
		if (spender) {
			return spender;
		}
		const url = `${process.env.INCH_SWAP_API_URL}${chainId}/approve/spender`;
		try {
			const { data } = await axios.get(url, this.header);
			if (!spender) {
				spender = new this.spenderModel({chainId, address: data.address});
				await spender.save();
			}
			return spender;
		} catch (e) {
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	/** check allowance */
	async checkAllowance(walletAddress: string, approveTrxnDto: ApproveTrxnDto) {
		const spender = await this.spenderModel.findOne({chainId: approveTrxnDto.chainId});
		const url = `${process.env.INCH_BALANCE_API_URL}${approveTrxnDto.chainId}/allowancesAndBalances/${spender.address}/${walletAddress}`;

		try {
			const { data } = await axios.post(url, {tokens: [approveTrxnDto.srcTokenAddress]}, this.header);
			let insufficent = false;
			if (data[approveTrxnDto.srcTokenAddress].allowance < approveTrxnDto.amount) {
				insufficent = true;
			}
			return {...data, insufficent};
		} catch (e) {
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	/** getting approve transaction */
  async getApproveTrxn(approveTrxnDto: ApproveTrxnDto) {
		const url = this.apiRequestUrl(
			approveTrxnDto.chainId, 
			'/approve/transaction', 
			approveTrxnDto.amount ? {tokenAddress: approveTrxnDto.srcTokenAddress, amount: approveTrxnDto.amount} : {tokenAddress: approveTrxnDto.srcTokenAddress}
		);
		try {
			const transaction = await axios.get(url, this.header);
			return transaction.data;
		} catch (e) {
			console.log(e)
			if (e.message) 
				throw new BadRequestException(e.message);
			else
				throw new Error('server failed');
		}
	}

	/** getting price and balance api */
	async getBalance(walletAddress, chainId) {
		const spender = await this.spenderModel.findOne({chainId});
		const balanceUrl = `${process.env.INCH_BALANCE_API_URL}${chainId}/allowancesAndBalances/${spender.address}/${walletAddress}`;
		const priceUrl = `${process.env.INCH_PRICE_API_URL}${chainId}`;
		try {
			const {data: balances} = await axios.get(balanceUrl, this.header);
			await delay(1000);
			const {data: prices} = await axios.get(priceUrl, {...this.header, params: {'currency': 'USD'}});
			return {balances, prices}
		} catch(e) {
			console.log(e)
			if (e.message) 
				throw new BadRequestException(e.message);
			else
				throw new Error('server failed');
		}
	}

	/** get tokens prices */
	async getTokensPrice(chainId: string, tokens: [string]) {
		const tokensStr = tokens.join(",");
		const url = `${process.env.INCH_PRICE_API_URL}${chainId}/${tokensStr}`;
		try {
			const {data: prices} = await axios.get(url, this.header);
			// const {data: prices} = await axios.get(priceUrl, this.header);
			return {prices}
		} catch(e) {
			console.log(e)
			if (e.message) 
				throw new BadRequestException(e.message);
			else
				throw new Error('server failed');
		}
	}

	/** receive quote api */
	async receiveQuote(walletAddress: string, receiveQuoteDto: any): Promise<any> {
		let srcTokenAmount, srcTokenPrice, dstTokenAmount, dstTokenPrice;
		if (receiveQuoteDto.srcChain != receiveQuoteDto.dstChain) {
			const url =`${process.env.INCH_CROSSCHAIN_QUOTER_API_URL}?${new URLSearchParams(receiveQuoteDto).toString()}&walletAddress=${walletAddress}`;
			try {
				const {data} = await axios.get(url, this.header);
				srcTokenAmount = data.srcTokenAmount;
				dstTokenAmount = data.dstTokenAmount;
				srcTokenPrice = data.prices.usd.srcToken;
				dstTokenPrice = data.prices.usd.dstToken;
				return {srcTokenAmount, srcTokenPrice, dstTokenAmount, dstTokenPrice};
			} catch (e) {
				console.log(e)
				if (e.code == "ERR_BAD_REQUEST") 
					throw new BadRequestException(e.response.data);
				else
					throw new Error('server failed');
			}
		} else {
			// url =`${process.env.INCH_CHAIN_QUOTER_API_URL}${receiveQuoteDto.dstChain}/quote/receive?fromTokenAddress=${receiveQuoteDto.srcTokenAddress}&toTokenAddress=${receiveQuoteDto.dstTokenAddress}&amount=${receiveQuoteDto.amount}&walletAddress=${walletAddress}&gasPrice=maxReturnResult&gasPrice=5000000000`;
			const url = `https://api.1inch.dev/swap/v6.0/${receiveQuoteDto.dstChain}/quote?src=${receiveQuoteDto.srcTokenAddress}&dst=${receiveQuoteDto.dstTokenAddress}&amount=${receiveQuoteDto.amount}&fee=3`;
			const priceUrl = `https://api.1inch.dev/price/v1.1/${receiveQuoteDto.dstChain}/${receiveQuoteDto.srcTokenAddress},${receiveQuoteDto.dstTokenAddress}?currency=USD`;
			try {
				const {data} = await axios.get(url, this.header);
				await delay(1000)
				const {data: priceData} = await axios.get(priceUrl, this.header);
				console.log(priceData)
				srcTokenAmount = receiveQuoteDto.amount;
				dstTokenAmount = data.dstAmount;
				srcTokenPrice = priceData[receiveQuoteDto.srcTokenAddress];
				dstTokenPrice = priceData[receiveQuoteDto.dstTokenAddress];
				return {srcTokenAmount, srcTokenPrice, dstTokenAmount, dstTokenPrice};
			} catch(e) {
				console.log(e)
				if (e.code == "ERR_BAD_REQUEST") 
					throw new BadRequestException(e.response.data);
				else
					throw new Error('server failed');
			}
		}
	}

	/** create order */
	async createOrder(walletAddress, createOrderDto: ReceiveQuoteDto) {
		try {
			const quote = await this.sdk.getQuote({  
				amount: createOrderDto.amount,  
				srcChainId: createOrderDto.srcChain,  
				dstChainId: createOrderDto.dstChain,  
				enableEstimate: true,  
				srcTokenAddress: createOrderDto.srcTokenAddress, // USDT  
				dstTokenAddress: createOrderDto.dstTokenAddress, // BNB  
				walletAddress  
			})  
			const preset = PresetEnum.fast;
			// generate secrets  
			const secrets = Array.from({  
				length: quote.presets[preset].secretsCount
			}).map(() => '0x' + randomBytes(32).toString('hex'))  
			
			const hashLock =  
					secrets.length === 1  
							? HashLock.forSingleFill(secrets[0])  
							: HashLock.forMultipleFills(HashLock.getMerkleLeaves(secrets))  
	
			const secretHashes = secrets.map((s) => HashLock.hashSecret(s))  

			// // create order
			const {hash, quoteId, order} = await this.sdk.createOrder(quote, {  
					walletAddress,  
					hashLock,  
					preset,
					source: 'sdk-tutorial',
					// fee: {
					// 	takingFeeBps: 300,
					// 	takingFeeReceiver: '0x991efBFe0e0456a5969e7E33AE7b4bB1C329C833'
					// },  
					secretHashes  
			});
			/** save secret to database for hash */
			let orderSecrets = await this.orderModel.findOne({orderHash: hash});
			if (!orderSecrets) {
				orderSecrets = new this.orderModel({
					orderHash: hash,
					secrets
				});
				await orderSecrets.save();
			}
			return {
				maker: order.build().maker, 
				typedData: order.getTypedData(createOrderDto.srcChain), 
				hash, 
				submitData: {
					order: order.build(),
					srcChainId: createOrderDto.srcChain,
					extension: order.extension.encode(),
					quoteId,
					secretHashes
				}
			};
		} catch (e) {
			console.log(e)
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	/** submit order */
	async submitOrder(walletAddress: string, submitOrderDto: SubmitOrderDto, userId) {
		const url = `https://api.1inch.dev/fusion-plus/relayer/v1.0/submit`;
		try {
			if (submitOrderDto.secretHashes.length == 1) {
				delete submitOrderDto.secretHashes;
			}
			await axios.post(url, submitOrderDto, this.header);
			
			const history = new this.swapHistoryModel({
				orderHash: submitOrderDto.orderHash,
				status: 'pending',
				walletAddress,
				srcChainId: submitOrderDto.srcChainId,
				srcTokenAddress: submitOrderDto.order.makerAsset,
				srcAmount: submitOrderDto.order.makingAmount,
				dstChainId: submitOrderDto.dstChainId,
				dstTokenAddress: submitOrderDto.takerAsset,
				dstAmount: submitOrderDto.order.takingAmount,
				transactionHash: submitOrderDto.signature,
				userId,
				type: 'swap'
			});
			this.tasksService.enableDetectPendingSwap();
			return await history.save();
		} catch (e) {
			console.log(e)
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	/** ready to accept secret fills */
	async readyToAcceptSecretFills(orderHash: string) {
		/** check order status first */
		let url = `https://api.1inch.dev/fusion-plus/orders/v1.0/order/status/${orderHash}`;
		const {data} = await axios.get(url, this.header);
		if (  
			data.status === OrderStatus.Executed ||  
			data.status === OrderStatus.Expired ||  
			data.status === OrderStatus.Refunded  
		) {
			return {status: data.status};
		}
		
		await delay(1000);
		url = `https://api.1inch.dev/fusion-plus/orders/v1.0/order/ready-to-accept-secret-fills/${orderHash}`
		try {
			const {data} = await axios.get(url, this.header);
			return {data, status: "pending"};
		} catch (e) {
			console.log(e)
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	async getOrderStatus(orderHash: string) {
		let url = `https://api.1inch.dev/fusion-plus/orders/v1.0/order/status/${orderHash}`;
		const {data} = await axios.get(url, this.header);
		return data.status;
		
	}

	async getOrderDetails(orderHashes: string[]) {
		const url = 'https://api.1inch.dev/fusion-plus/orders/v1.0/order/status';
		try {
			const {data} = await axios.post(url, {orderHashes}, this.header);
			return data;
		} catch (e) {
			console.log(e)
			return [];
		}
	}

	/** submit secret */
	async submitSecret(orderHash: string, idx: number) {
		const url = `https://api.1inch.dev/fusion-plus/relayer/v1.0/submit/secret`;
		const order = await this.orderModel.findOne({orderHash});
		try {
			const {data} = await axios.post(url, {secret: order.secrets[idx], orderHash}, this.header);
			return data;
		} catch (e) {
			console.log(e)
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	/** receive quotes for single chain swap */
	async singleGetSwapTrxn(singleGetSwapTrxnDto: SingleGetSwapTrxnDto, walletAddress: string) {
		const url = this.apiRequestUrl(singleGetSwapTrxnDto.chain, '/swap', {
			...singleGetSwapTrxnDto,
			from: walletAddress,
			origin: walletAddress,
			fee: 0.3,
			referrer: '0xF70a4A55A30753F0437AE8Db97556406C2766EaD'
		});
		try {
			const {data} = await axios.get(url, this.header);
			return data;
		} catch (e) {
			console.log(e)
			if (e.code == "ERR_BAD_REQUEST") 
				throw new BadRequestException(e.response.data);
			else
				throw new Error('server failed');
		}
	}

	async getWalletTrxns(walletAddress: string, getSwapHistoryDto: GetSwapHistoryDto) {
		const matchConditions: any = {walletAddress};

		if (getSwapHistoryDto.startDate || getSwapHistoryDto.endDate) {
			matchConditions["createdAt"] = {};
			if (getSwapHistoryDto.startDate) {
				matchConditions["createdAt"]["$gte"] = new Date(getSwapHistoryDto.startDate);
			}
			if (getSwapHistoryDto.endDate) {
				const endDate = new Date(getSwapHistoryDto.endDate);
				endDate.setUTCHours(23, 59, 59, 999);
				matchConditions["createdAt"]["$lte"] = endDate;
			}
		}

		if (getSwapHistoryDto.filterSearch) {
			const searchRegex = new RegExp(getSwapHistoryDto.filterSearch, "i"); // Case-insensitive regex search
		  
			// Apply search to both srcTokenDetails.name and dstTokenDetails.name
			matchConditions["$or"] = [
			  { "srcTokenDetails.name": searchRegex },
			  { "dstTokenDetails.name": searchRegex }
			];
		}

		console.log(matchConditions)

		const pipeline: any = [
			{ $match: { walletAddress } }, // Initial filtering by walletAddress
		  
			{
			  $lookup: {
				from: "users",
				localField: "userId",
				foreignField: "_id",
				as: "user"
			  }
			},
			{ $unwind: "$user" },
			{
				"$lookup": {
					"from": "tokens",
					"let": {
					"srcTokenAddress": "$srcTokenAddress",
					"srcChain": {"$toString": "$srcChainId"}
					},
					"pipeline": [
					{
						"$match": {
						"$expr": {
							"$and": [
							{ "$eq": ["$address", "$$srcTokenAddress"] },
							{ "$eq": ["$chainId", "$$srcChain"] }
							]
						}
						}
					}
					],
					"as": "srcTokenDetails"
				}
			},
			{ $unwind: "$srcTokenDetails" },
			{
				"$lookup": {
					"from": "tokens",
					"let": {
					"dstTokenAddress": "$dstTokenAddress",
					"dstChain": {"$toString": "$dstChainId"}
					},
					"pipeline": [
					{
						"$match": {
						"$expr": {
							"$and": [
							{ "$eq": ["$address", "$$dstTokenAddress"] },
							{ "$eq": ["$chainId", "$$dstChain"] }
							]
						}
						}
					}
					],
					"as": "dstTokenDetails"
				}
			},
			{ $unwind: "$dstTokenDetails" },
		  
			// Apply dynamic filtering after lookups
			{ $match: matchConditions },
		  
			{ 
			  $facet: {
				totalCount: [{ $count: "total" }], // Count total after filtering
				data: [
				  { $sort: { createdAt: -1 } }, // Sort by newest first
				  { $skip: (getSwapHistoryDto.pageNum - 1) * getSwapHistoryDto.pageSize }, // Pagination: Skip previous pages
				  { $limit: getSwapHistoryDto.pageSize } // Pagination: Limit per page
				]
			  }
			}
		];
		const result = await this.swapHistoryModel.aggregate(pipeline);

		const total = result[0].totalCount.length > 0 ? result[0].totalCount[0].total : 0; // Extract total count
		const data = result[0].data;
		
		data.forEach((element, index, array) => {
			const srcNetwork = networks.find(network => network.chainId == element.srcChainId);
			const dstNetwork = networks.find(network => network.chainId == element.dstChainId);
			element.srcNetwork = srcNetwork;
			element.dstNetwork = dstNetwork;
			if (!element.type) {
				element.type = 'swap';
			}
		});
		
		return {data, total};
	}

	async submitSwapHistory(userId, data: SubmitSwapHistory) {
		let history = await this.swapHistoryModel.findOne({transactionHash: data.transactionHash});
		if (history) {
			throw new BadRequestException('transaction id existed already');
		}
		history = new this.swapHistoryModel({
			...data,
			userId
		});
		return await history.save();
	}

	async getChartData(userId, body: GetChartDataDto) {
		try {
			let url = ''
			if (body.type == 'candle') {
				url = `https://api.1inch.dev/charts/v1.0/chart/aggregated/${body.type}/${body.token0}/${body.token1}/${body.period}/${body.chainId}`;
			} else {
				url = `https://api.1inch.dev/charts/v1.0/chart/${body.type}/${body.token0}/${body.token1}/${body.period}/${body.chainId}`;
			}
			
			const {data} = await axios.get(url, this.header);
			return data;
		} catch (e) {
			console.log(e)
		}
	}

	/** create limit order sign data */
	async getLimitOrderData(walletAddress: string, getLimitOrderDto: GetLimitOrderDto) {
		try {
			const domain = getLimitOrderV4Domain(getLimitOrderDto.chainId);
			// console.log(BigInt(Math.floor(Date.now() / 1000) + getLimitOrderDto.expiresIn))
			// console.log(BigInt(Math.floor(Date.now() / 1000)) + BigInt(getLimitOrderDto.expiresIn))
			// return;
			let dstTokenAddress = getLimitOrderDto.dstTokenAddress;
			const makerTraits = MakerTraits.default()
				// .enableNativeUnwrap()
				.withExpiration(BigInt(Math.floor(Date.now() / 1000)) + BigInt(getLimitOrderDto.expiresIn))
				.allowPartialFills() // If you wish to allow partial fills
				.allowMultipleFills();
			if (isNativeToken(getLimitOrderDto.dstTokenAddress) || WRAPPED_NATIVE_TOKENS[getLimitOrderDto.chainId].toLowerCase() == getLimitOrderDto.dstTokenAddress.toLowerCase()) {
				makerTraits.enableNativeUnwrap();
				dstTokenAddress = WRAPPED_NATIVE_TOKENS[getLimitOrderDto.chainId].toLowerCase();
			}
	
			const order = new LimitOrder({
				makerAsset: new Address(getLimitOrderDto.srcTokenAddress), 
				takerAsset: new Address(dstTokenAddress), //1INCH
				makingAmount: BigInt(getLimitOrderDto.srcAmount), // 1 USDT
				takingAmount: BigInt(getLimitOrderDto.dstAmount), // 10 1INCH
				maker: new Address(walletAddress),
				salt: BigInt(Math.floor(Math.random() * 100000000)),
				receiver: new Address(walletAddress),
			}, makerTraits);
	
			const typedData = order.getTypedData(getLimitOrderDto.chainId)
			const orderHash  = order.getOrderHash(getLimitOrderDto.chainId);
			const extension = order.extension;
			return {typedData, orderHash, extension};
		} catch (e) {
			console.log(e)
			throw new BadRequestException('Token pair is not supported');
		}
	}

	async submitLimitOrder(walletAddress, body) {
		try {
			const url = `https://api.1inch.dev/orderbook/v4.0/${body.chainId}`;
			const {data: res} = await axios.post(url, {
				orderHash: body.orderHash,
				signature: body.signature,
				data: {...body.data, extension: "0x"}
			}, this.header);
			return res;
		} catch (e) {
			console.log(e)
		}
	}

	async getLimitOrderList(walletAddress, query) {
		try {
			const url = `https://api.1inch.dev/orderbook/v4.0/${query.chainId}/address/${walletAddress}?page=1&limit=100&statuses=${query.statuses}&sortBy=createDateTime`;
			const {data} = await axios.get(url, this.header);
			const res = []
			for(let i = 0; i < data.length; i++) {
				const makerToken = await this.tokenModel.findOne({address: data[i].data.makerAsset});
				const takerToken = await this.tokenModel.findOne({address: data[i].data.takerAsset});
				res.push({...data[i], makerToken, takerToken});
			}
			return res;
		} catch (e) {
			console.log(e)
		}
	}

	async getPendingSwapOrders() {
		try {
			const orders = await this.swapHistoryModel.find({status: 'pending'});
			return orders;
		} catch (e) {
			console.log(e)
		}
	}

	async updateOrderStatus(orderHash: string, status: string) {
		try {
			const order = await this.swapHistoryModel.findOne({orderHash});
			order.status = status;
			await order.save();
			return order;
		} catch (e) {
			console.log(e)
		}
	}

	/** private functions */
	apiRequestUrl(chainId: number, methodName: string, queryParams) {
		return process.env.INCH_SWAP_API_URL + chainId + methodName + "?" + new URLSearchParams(queryParams).toString();
	}

	private serializeBigInt(obj: any): any {
		if (typeof obj === 'bigint') {
		return obj.toString(); // Convert BigInt to string
		}

		if (Array.isArray(obj)) {
		return obj.map((item) => this.serializeBigInt(item));
		}

		if (obj && typeof obj === 'object') {
		return Object.fromEntries(
			Object.entries(obj).map(([key, value]) => [key, this.serializeBigInt(value)]),
		);
		}

		return obj; // Return primitive values as-is
	}

	async getHistories(userId: string, walletAddress: string): Promise<boolean> {
		try {
			const url = `https://api.1inch.dev/history/v2.0/history/${walletAddress}`;
			const response = await axios.get(url, this.header);

			const histories = response.data.items;
			const historyDocuments = [];

			for (const history of histories) {
			const details = history?.details;
			const actions = details?.tokenActions;

			if (
				(details?.status === 'completed' || details?.type === 'SwapExactInput') &&
				Array.isArray(actions) &&
				actions.length >= 2
			) {
				const exists = await this.swapHistoryModel.findOne({
				transactionHash: details.txHash,
				});

				if (!exists) {
				const newHistory = new this.swapHistoryModel({
					createdAt: history.timeMs,
					walletAddress,
					srcChainId: actions[0].chainId,
					srcTokenAddress: actions[0].address,
					srcAmount: actions[0].amount,
					dstChainId: actions[1].chainId,
					dstTokenAddress: actions[1].address,
					dstAmount: actions[1].amount,
					transactionHash: details.txHash,
					userId,
					type: 'swap',
				});

				await newHistory.save();
				}
			}
			}

			return true;
		} catch (e) {
			console.error('Error fetching 1inch histories:', e?.response?.data || e);
			return false;
		}
	}

	async getValueChartData(walletAddress, body: GetValueChartDataDto) {
		try {
			let url = `https://api.1inch.dev/portfolio/portfolio/v4/general/value_chart?addresses=${walletAddress}&timerange=${body.timerange}`;
			const {data} = await axios.get(url, this.header);
			return data;
		} catch (e) {
			console.log(e)
		}
	}
	async get14DayVolume (walletAddress: string) {
		const url = `https://api.1inch.dev/portfolio/portfolio/v4/general/value_chart?addresses=${walletAddress}&timerange=1month`;
		console.log("-url",url);
		const {data} = await axios.get(url, this.header);

		const now = Date.now() / 1000;
		const fourteenDaysAgo = now - 14 * 24 * 60 * 60;

		const swaps14day = data.result.filter((tx: any) =>
			tx.timestamp >= fourteenDaysAgo
		);

		const totalVolume = swaps14day.reduce((acc: number, tx: any) => {
			return acc + (tx.value_usd || 0);
		}, 0);

		
		const swaps2 = data.items.filter((tx: any) => tx.type === "swap");

		const totalFees = swaps2.reduce((acc: number, tx: any) => {
			return acc + (tx.fee_usd || 0);
		}, 0);


		return {totalVolume, totalFees};
	};


}
