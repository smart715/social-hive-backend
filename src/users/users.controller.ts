import { Request } from 'express';
import { LoginUserDto } from './dto/login-user.dto';
import { Controller, Get, Post, Body, Param, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';
import { WalletSignDto } from './dto/wallet-sign.dto';
import { VerifySignatureGuard } from 'src/auth/guards/verify-signature.guard';
import { VerifyUuidDto } from './dto/verify-uuid.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  /** Register user */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({summary: 'Register user'})
  @ApiCreatedResponse({})
  async register(@Body() createUserDto: CreateUserDto) {
      return await this.usersService.create(createUserDto);
  }

  /** verify email */
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Verify Email'})
  @ApiOkResponse({})
  async verifyEmail(@Req() req: Request, @Body() verifyUuidDto: VerifyUuidDto) {
      return await this.usersService.verifyEmail(req, verifyUuidDto);
  }

  /** Signin user */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Login User'})
  @ApiOkResponse({})
  async login(@Req() req: Request, @Body() loginUserDto: LoginUserDto) {
      return await this.usersService.login(req, loginUserDto);
  }

  /** generated wallet auth message */
  @Get('/:walletAddress/generate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Generate Wallet Auth Message'})
  @ApiOkResponse({})
  async getAuthMessage(@Param('walletAddress') walletAddress: string) {
    return await this.usersService.generateAuthMessage(walletAddress);
  }

  /** signin by wallet */
  @Post('login-wallet')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Login By Wallet'})
  @ApiOkResponse({})
  @UseGuards(VerifySignatureGuard)  /** this is for verify signature before login process */
  async loginWallet(@Req() req: Request, @Body() loginUserDto: WalletSignDto) {
    const { walletAddress } = loginUserDto;
      return await this.usersService.loginByWallet(req, walletAddress);
  }
}
