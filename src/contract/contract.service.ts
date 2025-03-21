import { Injectable, OnModuleInit } from '@nestjs/common';
import { ethers, WebSocketProvider, formatUnits } from 'ethers';
import RewardManagerABI from './abi/RewardManagerABI.json'; // Your ABI file
import { RewardService } from 'src/reward/reward.service';

@Injectable()
export class ContractService implements OnModuleInit {
  private provider: WebSocketProvider;
  private contract: ethers.Contract;

  constructor(private readonly rewardService: RewardService) {
    // this.provider = new WebSocketProvider(
    //   `wss://go.getblock.io/${process.env.GETBLOCK_KEY}`
    // );
    // this.contract = new ethers.Contract(
    //   '0xE4218DdB975e48b0546Ec040f422563fE8868EcC', // Your contract address
    //   RewardManagerABI,
    //   this.provider
    // );
  }

  async onModuleInit() {
    // Listening to the RewardClaimed event
    // this.contract.on('RewardClaimed', async (user, amount, userId, nonce, event) => {
    //   try {
    //     await this.rewardService.submitClaim(userId, {
    //       walletAddress: user,
    //       claimedAmount: parseFloat(formatUnits(amount, 18)),
    //       rewardRound: parseFloat(nonce),
    //       transactionHash: event.log.transactionHash
    //     })
    //   } catch (e) {
    //     console.log(e)
    //   }
    // });

    // console.log('Event listeners are active.');
  }
}
