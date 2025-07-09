import { LoginUserDto } from './dto/login-user.dto';
import { Controller, Get, Post, Body, Param, Request, UseGuards, Req, HttpCode, HttpStatus, UseInterceptors, BadRequestException, UploadedFiles, Query } from '@nestjs/common';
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
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { WalletSignDto } from './dto/wallet-sign.dto';
import { VerifySignatureGuard } from 'src/auth/guards/verify-signature.guard';
import { VerifyOTPDto } from './dto/verify-otp.dto';
import { AuthGuard } from '@nestjs/passport';
import { ResendOTPDto } from './dto/resend-otp.dto';
import { AnyFilesInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { S3Service } from 'src/posts/s3.service';
import { ChangePasswordDto, ForgotPasswordDto, ResetPasswordDto, VerifyResetPasswordDto } from './dto/reset-password.dto';
import { SignedUserDto } from './dto/signed-user.dto';
import { IsNotEmpty, Matches } from 'class-validator';
import { validateWalletAddress } from 'src/utils';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { MailchimpService } from './mailchimp.service';
import { GetListDto } from './admindto/get-list.dto';
import { TelegramSignDto } from './dto/telegram-sign.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly s3Service: S3Service,
    private readonly mailchimpService: MailchimpService,
  ) {}

  @Get('add_audience')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Add email to mailchimp audience'})
  @ApiOkResponse({})
  async addEmailToAudience(@Query('email') email: string) {
    return await this.mailchimpService.addEmailToAudience(email);
  }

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

  @Get('referral-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Get user referral code'})
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({})
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async getReferralCode(@Req() req) {
    return await this.usersService.getReferralCode(req.user._id);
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

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Reactive access token from refreshtoken'})
  @ApiBody({
		description: 'Update Profile',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        refreshToken: { type: 'string', example: '' },
      }
    }
  })
  @ApiOkResponse({})
  async generateTokenFromRefresh(@Req() req, @Body() body: { refreshToken: string }) {
    const { refreshToken } = body;
    console.log(refreshToken)
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required.');
    }
    return await this.usersService.generateTokenFromRefresh(req, refreshToken);
  }

  /** generated wallet auth message */
  @Get('/:walletAddress/generate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Generate Wallet Auth Message'})
  @ApiOkResponse({})
  async getAuthMessage(@Param('walletAddress') walletAddress: string) {
    validateWalletAddress(walletAddress)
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

  /** signin by wallet */
  @Post('login-telegram')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Login By Telegram'})
  @ApiOkResponse({})
  @UseGuards(VerifySignatureGuard)  /** this is for verify signature before login process */
  async loginTelegram(@Req() req, @Body() loginUserDto: TelegramSignDto) {
      return await this.usersService.loginByTelegram(req, loginUserDto);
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

  /** getting folloers */
  @Get(':userId/followers')
  @HttpCode(HttpStatus.OK)
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Getting followed users'})
  @ApiOkResponse({})
  async followers(@Param() params, @Query() query: SignedUserDto) {
    return await this.usersService.getFollowers(params.userId, query.signedUser);
  }

  /** getting followings */
  @Get(':userId/followings')
  @HttpCode(HttpStatus.OK)
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Getting followed users'})
  @ApiOkResponse({})
  async followings(@Param() params, @Query() query: SignedUserDto) {
    return await this.usersService.getFollowing(params.userId, query.signedUser);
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

  /** update profile */
  @Post('update-profile')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({summary: 'Update user profile'})
  @ApiConsumes('multipart/form-data')
  @ApiBody({
		description: 'Update Profile',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
				fullName: { type: 'string', example: '' },
				walletAddress: { type: 'string', example: '' },
        profileImageUrl: { type: 'string', example: '' },
        profileImage: {
          type: 'string',
          format: 'binary',
				},
        bannerImageUrl: { type: 'string', example: '' },
        bannerImage: {
          type: 'string',
          format: 'binary',
        },
			},
		},
	})
	@UseInterceptors(
		AnyFilesInterceptor({
      fileFilter: (req, file, cb) => {
        const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
        if (file && !allowedMimeTypes.includes(file.mimetype)) {
          return cb(new BadRequestException(`Unsupported file type: ${file.mimetype}`), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 8 * 1024 * 1024, // 8 MB per file
      },
    }),
	)
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async updateProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @UploadedFiles() mediaFiles: Express.Multer.File[],
    @Request() req,
  ) {
    // Find bannerImage and profileImage by fieldname
    let bannerImageUrl: string | null = null;
    let profileImageUrl: string | null = null;
    if (mediaFiles && mediaFiles.length > 0) {
      const bannerImage = mediaFiles.find(file => file.fieldname === 'bannerImage');
      const profileImage = mediaFiles.find(file => file.fieldname === 'profileImage');
      if (bannerImage) {
        bannerImageUrl = await this.s3Service.uploadFileToS3(bannerImage);
      }
      if (profileImage) {
        profileImageUrl = await this.s3Service.uploadFileToS3(profileImage);
      }
    }

    if (updateProfileDto.bannerImageUrl === '') {
      bannerImageUrl = '';
    }
    if (updateProfileDto.profileImageUrl === '') {
      profileImageUrl = '';
    }
    return await this.usersService.updateProfile(req.user._id, updateProfileDto, bannerImageUrl, profileImageUrl);
  }

  @Post('update-email')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({summary: 'Update user profile'})
  @ApiBody({
		description: 'Update Profile',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        email: { type: 'string', example: '' },
      }
    }
  })
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async updateEmail(@Body() body: {email}, @Request() req) {
    return await this.usersService.updateEmail(req.user._id, body.email);
  }

  @Post('verify-updatedEmail')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({summary: 'Update user email verify'})
  @ApiBody({
		description: 'Update Profile',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        email: { type: 'string', example: '' },
        verification: { type: 'string', example: '' },
      }
    }
  })
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async verifyUpdatedEmail(@Body() body: {email: string, verification: string}, @Request() req) {
    return await this.usersService.verifyUpdatedEmail(req.user._id, body.email, body.verification);
  }

  /** get user information by id */
  @Get(':userId')
  @HttpCode(HttpStatus.OK)
  @ApiParam({name: 'userId', description: 'userId'})
  @ApiOperation({summary: 'Getting user info by id'})
  @ApiOkResponse({})
  async getUserById(@Param() params) {
    return await this.usersService.getUserById(params.userId);
  }

  /** Endpoint to request a password reset */ 
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Forgot Password'})
  @ApiOkResponse({})
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return await this.usersService.sendResetPasswordToken(forgotPasswordDto.email);
  }

  /** verify reset password OTP */
  @Post('verify-reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Reset Password'})
  @ApiOkResponse({})
  async verifyResetPassword(@Body() verifyResetPasswordDto: VerifyResetPasswordDto) {
    return await this.usersService.verifyResetPassword(verifyResetPasswordDto);
  }

  /** reset password */
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Reset Password'})
  @ApiOkResponse({})
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.usersService.resetPassword(resetPasswordDto);
  }

  /** change password */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Change Password'})
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({})
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async changePassword(@Body() changePasswordDto: ChangePasswordDto, @Request() req) {
    return await this.usersService.changePassword(req.user._id, changePasswordDto);
  }

  @Post('check-email-registered')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
		description: 'Update Profile',
		type: 'object',
		schema: {
			type: 'object',
			properties: {
        email: { type: 'string', example: '' },
      }
    }
  })
  @ApiOperation({summary: 'Check Email if it is registered'})
  @ApiOkResponse({})
  async checkEmailRegistered(@Body() body: {email: string}) {
    const email = body.email;

    // Regular expression for email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Validate email
    if (!email || !emailRegex.test(email)) {
      throw new BadRequestException('Invalid email format');
    }
    return await this.usersService.checkEmailRegistered(email);
  }


  @Post('referred-users')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({summary: 'Get referred users'})
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({})
  @ApiBearerAuth()
	@ApiHeader({
		name: 'x-token',
		description: 'the token we need for auth.'
	})
  async getReferredUsers(@Body() body: GetListDto, @Req() req) {
    return await this.usersService.getReferredUsers(body, req.user._id);
  }
  
}
