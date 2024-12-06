import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(walletAddress: string) {
    const user = this.usersService.findByWalletAddress(walletAddress);
    if (!user) {
      throw new Error('User not found');
    }

    const payload = { sub: user.id, walletAddress: walletAddress };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
