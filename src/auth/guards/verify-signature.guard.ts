import { Injectable, CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WalletSignDto } from 'src/users/dto/wallet-sign.dto';
import { AuthMessage } from 'src/users/interfaces/auth-message.interface';
import { ethers } from 'ethers';
import dayjs from 'dayjs';

export const AUTH_MESSAGE =
  'This request will not trigger a blockchain transaction or cost any gas fees.';

export const AuthMessageStatus = {
	expired: 'expired',
	pending: 'pending',
	used: 'used'
}

@Injectable()
export class VerifySignatureGuard implements CanActivate {
  constructor(
    @InjectModel('AuthMessage') private readonly authMessageModel: Model<AuthMessage>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const [req] = context.getArgs();
    const { body } = req;
    const { signature, nonce, walletAddress } = body as WalletSignDto;

    /** finding auth message from nonce in database */
    try {
      const foundMessage = await this.authMessageModel.findById(nonce);
      if (!foundMessage) {
        throw new NotFoundException('User not found');
      }
  
      /** check if wallet address is existed one in database */
      if (
        foundMessage.walletAddress.toLowerCase() !== walletAddress.toLowerCase()
      ) {
        throw new BadRequestException('Unmatched wallet address');
      }
  
      /** check the signature expire time  */
      if (
        dayjs(foundMessage?.createdAt).isBefore(dayjs().subtract(120, 'seconds'))
      ) {
        await this.authMessageModel.updateOne({_id: foundMessage._id}, {
          status: AuthMessageStatus.expired,
        });
  
        throw new UnauthorizedException('The signature had already expired');
      }
  
      if (foundMessage.authMessageStatus !== AuthMessageStatus.pending) {
        throw new UnauthorizedException(
          `The message had already been ${foundMessage.authMessageStatus}`,
        );
      }
  
      let signerWalletAddress: string;
  
      try {
        signerWalletAddress = this.verifySignature({
          signature,
          walletAddress,
          nonce,
        });
      } catch (error) {
        throw new BadRequestException('Error verifying signature');
      }
  
      /** check if signer wallet and wallet are same */
      if (
        !signerWalletAddress ||
        signerWalletAddress?.toLowerCase() !== walletAddress?.toLowerCase()
      ) {
        throw new BadRequestException('Wrong signature');
      }
  
      /** set auth message status as used */
      await this.authMessageModel.updateOne({_id: foundMessage.id}, {
        status: AuthMessageStatus.used,
      });
  
      return true;
    } catch (error) {
      if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid nonce format. Please provide a valid ObjectId.');
      }
      throw error;
    }

  }

  /** verify signature */
  verifySignature({
    signature,
    walletAddress,
    nonce,
  }: {
    signature: string;
    walletAddress: string;
    nonce: string;
  }): string {
    const message = `${AUTH_MESSAGE}\n\nWallet address:\n${walletAddress.toLowerCase()}\n\nNonce:\n${nonce}`;
    const messageHash = ethers.hashMessage(message);
    const recoveredAddress = ethers.recoverAddress(
      messageHash,
      signature,
    );
    return recoveredAddress;
  }
}