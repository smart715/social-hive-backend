export const topTokens = [
  {chainId: "1", symbol: "ETH"},
  {chainId: "1", symbol: "WETH"},
  {chainId: "1", symbol: "USDC"},
  {chainId: "1", symbol: "DAI"},
  {chainId: "1", symbol: "USDT"},
  {chainId: "1", symbol: "WBTC"},
  {chainId: "1", symbol: "cbBTC"},
  {chainId: "56", symbol: "BNB"},
  {chainId: "56", symbol: "WBNB"},
  {chainId: "56", symbol: "USDC"},
  {chainId: "56", symbol: "DAI"},
  {chainId: "56", symbol: "USDT"},
  {chainId: "56", symbol: "BTCB"},
  {chainId: "56", symbol: "BUSD"},
  {chainId: "137", symbol: "POL"},
  {chainId: "137", symbol: "WETH"},
  {chainId: "137", symbol: "DAI"},
  {chainId: "137", symbol: "USDC"},
  {chainId: "137", symbol: "USDT"},
  {chainId: "137", symbol: "WBTC"},
  {chainId: "100", symbol: "xDAI"},
  {chainId: "100", symbol: "WXDAI"},
  {chainId: "100", symbol: "WETH"},
  {chainId: "100", symbol: "USDT"},
  {chainId: "100", symbol: "WBTC"},
  {chainId: "43114", symbol: "AVAX"},
  {chainId: "43114", symbol: "WAVAX"},
  {chainId: "43114", symbol: "DAI.e"},
  {chainId: "43114", symbol: "USDC.e"},
  {chainId: "43114", symbol: "USDT.e"},
  {chainId: "43114", symbol: "WBTC.e"},
  {chainId: "43114", symbol: "WETH.e"},
  {chainId: "250", symbol: "FTM"},
  {chainId: "250", symbol: "WFTM"},
  {chainId: "250", symbol: "lzUSDC"},
  {chainId: "1313161554", symbol: "ETH"},
  {chainId: "1313161554", symbol: "WETH"},
  {chainId: "1313161554", symbol: "DAI"},
  {chainId: "1313161554", symbol: "USDT.e"},
  {chainId: "1313161554", symbol: "WBTC"},
  {chainId: "1313161554", symbol: "USDC.e"},
  {chainId: "8217", symbol: "KAIA"},
  {chainId: "8217", symbol: "WKLAY"},
  {chainId: "8217", symbol: "KDAI"},
  {chainId: "8217", symbol: "oWBTC"},
  {chainId: "8217", symbol: "oUSDT"},
  {chainId: "8217", symbol: "oUSDC"},
  {chainId: "10", symbol: "ETH"},
  {chainId: "10", symbol: "WETH"},
  {chainId: "10", symbol: "OP"},
  {chainId: "10", symbol: "DAI"},
  {chainId: "10", symbol: "USDC"},
  {chainId: "10", symbol: "USDT"},
  {chainId: "10", symbol: "WBTC"},
  {chainId: "42161", symbol: "ETH"},
  {chainId: "42161", symbol: "WETH"},
  {chainId: "42161", symbol: "ARB"},
  {chainId: "42161", symbol: "DAI"},
  {chainId: "42161", symbol: "USDC"},
  {chainId: "42161", symbol: "USDT"},
  {chainId: "42161", symbol: "WBTC"},
  {chainId: "42161", symbol: "cbBTC"},
  {chainId: "324", symbol: "ETH"},
  {chainId: "324", symbol: "WETH"},
  {chainId: "324", symbol: "USDC.e"},
  {chainId: "324", symbol: "ZK"},
  {chainId: "8453", symbol: "ETH"},
  {chainId: "8453", symbol: "WETH"},
  {chainId: "8453", symbol: "USDC"},
  {chainId: "8453", symbol: "DAI"},
  {chainId: "8453", symbol: "cbETH"},
  {chainId: "8453", symbol: "USDbc"},
  {chainId: "8453", symbol: "cbBTC"},
];

export const networks = [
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

export const WRAPPED_NATIVE_TOKENS: Record<number, string> = {
  1: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",        // Ethereum (WETH)
  56: "0xBB4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",       // BNB Chain (WBNB)
  137: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619",      // Polygon (WETH)
  100: "0x6A023CCD1ff6F2045C3309768eAd9E68F978f6e1",      // Gnosis Chain (WXDAI)
  43114: "0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7",    // Avalanche (WAVAX)
  250: "0x21be370d5312f44cb42ce377bc9b8a0cef1a4c83",      // Fantom (WFTM)
  1313161554: "0xC9BdeEd33CD01541e1eeD10f90519d2C06Fe3feB", // Aurora (WETH)
  8217: "0xe4f05A66Ec68B54A58B17c22107b02e0232cC817",     // Klaytn (WKLAY)
  42161: "0x82af49447d8a07e3bd95bd0d56f35241523fbab1",    // Arbitrum (WETH)
  10: "0x4200000000000000000000000000000000000006",       // Optimism (WETH)
  8453: "0x4200000000000000000000000000000000000006",     // Base (WETH)
  324: "0x5aea5775959fbc2557cc8789bc1bf90a239d9a91",      // zkSync Era (WETH)
};