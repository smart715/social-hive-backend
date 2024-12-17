import { LoginUserDto } from './dto/login-user.dto';
import { Controller, Get, Post, Body, Param, Request, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { WalletSignDto } from './dto/wallet-sign.dto';
import { VerifySignatureGuard } from 'src/auth/guards/verify-signature.guard';
import { VerifyOTPDto } from './dto/verify-otp.dto';
import { AuthGuard } from '@nestjs/passport';
import { ResendOTPDto } from './dto/resend-otp.dto';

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
  async verifyEmail(@Req() req, @Body() verifyOTPDto: VerifyOTPDto) {
      return await this.usersService.verifyEmail(req, verifyOTPDto);
  }

  /** resend email */
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Resend Verify Email'})
  @ApiOkResponse({})
  async resendOTP(@Body() resendOTPDto: ResendOTPDto) {
      return await this.usersService.resendOTP(resendOTPDto);
  }

  /** Signin user */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Login User'})
  @ApiOkResponse({})
  async login(@Req() req, @Body() loginUserDto: LoginUserDto) {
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
  async loginWallet(@Req() req, @Body() loginUserDto: WalletSignDto) {
    const { walletAddress } = loginUserDto;
      return await this.usersService.loginByWallet(req, walletAddress);
  }

  /** following user */
  @Post(':userId/follow')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Follow User'})
  @ApiOkResponse({})
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async followUser(@Param() params, @Request() req) {
    return await this.usersService.followUser(params.userId, req.user._id);
  }

  @Get(':userId/followers')
  @HttpCode(HttpStatus.OK)
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Getting followed users'})
  @ApiOkResponse({})
  async followers(@Param() params) {
    return await this.usersService.getFollowers(params.userId);
  }

  /** unfollowing user */
  @Post(':userId/unfollow')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Unfollow User'})
  @ApiOkResponse({})
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async unfollowUser(@Param() params, @Request() req) {
    return await this.usersService.unfollowUser(params.userId, req.user._id);
  }
}
