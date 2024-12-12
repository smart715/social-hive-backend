import { Request } from 'express';
import { AuthService } from './../auth/auth.service';
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { User } from './interfaces/user.interface';

@Injectable()
export class UsersService {
    constructor(
      @InjectModel('User') private readonly userModel: Model<User>,
      private readonly authService: AuthService,
    ) {}

    async create(createUserDto: CreateUserDto): Promise<User> {
      const user = new this.userModel(createUserDto);
      await this.isEmailUnique(user.email);
      await user.save();
      return this.buildRegistrationInfo(user);
    }

    async login(req: Request, loginUserDto: LoginUserDto) {
      const user = await this.findUserByEmail(loginUserDto.email);
      await this.checkPassword(loginUserDto.password, user);
      return {
        email: user.email,
        refreshToken: await this.authService.createRefreshToken(req, user._id),
        accessToken: await this.authService.createAccessToken(user._id),
      };
    }

    private async isEmailUnique(email: string) {
      const user = await this.userModel.findOne({email});
      if (user) {
        throw new BadRequestException('Email must be unique.');
      }
    }

    private buildRegistrationInfo(user): any {
      const userRegistrationInfo = {
        email: user.email,
      };
      return userRegistrationInfo;
    }

    private async findUserByEmail(email: string): Promise<User> {
      const user = await this.userModel.findOne({email});
      if (!user) {
        throw new NotFoundException('Wrong email.');
      }
      return user;
    }

    private async checkPassword(attemptPass: string, user) {
      const match = await bcrypt.compare(attemptPass, user.password);
      if (!match) {
        throw new NotFoundException('Email and password are not match.');
      }
      return match;
    }
}
