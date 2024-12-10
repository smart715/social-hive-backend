import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(walletAddress: string) {
    const user = await this.usersService.findByWalletAddress(walletAddress);
    if (!user) {
      return this.signUp(walletAddress);
    }

    return {
      access_token: await this.generateAccessToken(user),
    };
  }

  async signUp(walletAddress: string) {
    const user = await this.usersService.create({
      walletAddress: walletAddress,
    });
    return {
      access_token: await this.generateAccessToken(user),
    };
  }

  async generateAccessToken(user: User) {
    return await this.jwtService.signAsync({
      sub: user.id,
      walletAddress: user.walletAddress,
    });
  }
}
