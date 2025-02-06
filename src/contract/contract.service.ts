import { Injectable, OnModuleInit } from '@nestjs/common';
import { ethers, WebSocketProvider, formatUnits } from 'ethers';
import RewardManagerABI from './abi/RewardManagerABI.json'; // Your ABI file

@Injectable()
export class ContractService implements OnModuleInit {
  private provider: WebSocketProvider;
  private contract: ethers.Contract;

  constructor() {
    this.provider = new WebSocketProvider(
      `wss://go.getblock.io/${process.env.GETBLOCK_KEY}`
    );

    this.contract = new ethers.Contract(
      process.env.REWARD_CONTRACT_ADDRESS, // Your contract address
      RewardManagerABI,
      this.provider
    );
  }

  async onModuleInit() {
    console.log('Listening for contract events...');

    // Listening to the DebugMessageHash event
    this.contract.on('DebugMessageHash', (messageHash, ethSignedMessageHash, event) => {
      console.log('DebugMessageHash Event Received:');
      console.log('Message Hash:', messageHash);
      console.log('Ethereum Signed Message Hash:', ethSignedMessageHash);
      console.log('Block:', event.blockNumber);
    });

    // Listening to the RewardClaimed event
    this.contract.on('RewardClaimed', (user, amount, userId, nonce, event) => {
        console.log(event)
      console.log('RewardClaimed Event:');
      console.log(`User: ${user}`);
      console.log(`Amount: ${formatUnits(amount, 18)}`);
      console.log(`User ID: ${userId}`);
      console.log(`Nonce: ${nonce}`);
      console.log('Transaction Hash:', event.transactionHash);
    });

    console.log('Event listeners are active.');
  }
}
