import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { UserFollow } from 'src/users/schemas/user-follow.schema';
import { GetServerDto } from './dto/get-server.dto';
import { SubscribeDto } from './dto/subscribe.dto';
import { ServerFollow } from './interfaces/follow.interface';
import { Server } from './interfaces/server.interface';
import { Subscription } from './interfaces/subscription.interface';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';

@Injectable()
export class ServersService {
    constructor(
        @InjectModel('Server') private readonly serverModel: Model<Server>,
        @InjectModel('ServerFollow') private readonly serverFollowModel: Model<ServerFollow>,
        @InjectModel('Subscription') private readonly subscriptionModel: Model<Subscription>,
        // @InjectModel('Comment') private readonly commentModel: Model<Comment>,
        @InjectModel('UserFollow') private readonly userFollowModel: Model<UserFollow>,
    ) { }


    /** getting all servers */
    async getAllServers(getServerDto: GetServerDto): Promise<any> {
        try {
            const query: any = { isDeleted: false }; // Base query
    
            // Add userId to the query if it exists in getServerDto
            if (getServerDto.userId) {
                query.userId = getServerDto.userId;
            }
            const totalCount = await this.serverModel.countDocuments(query);

            const servers = await this.serverModel
                    .find(query)
                    .populate('userId', 'fullName walletAddress email profileImage')
                    .sort({ createdAt: -1 })
                    .skip((getServerDto.pageNum - 1) * getServerDto.pageLength) 
                    .limit(getServerDto.pageLength) 
                    .exec();
    
            // Check if the user has liked each server
            const serversWithLikes = await Promise.all(
                servers.map(async (server) => {
                    // Check if the user has liked this server
                    const like = await this.serverFollowModel.findOne({
                        userId: getServerDto.signedUser,
                        serverId: server._id,
                    });
    
                    let reservers = [];
                    reservers = await this.serverModel.find({reserverId: server._id, isDeleted: {$ne: true}}).populate('userId', 'fullName email profileImage').select({createdAt: 1, updatedAt: 1}).exec();
            
                    // Add likedByUser to the server object
                    return {
                        ...server.toObject(),
                        likedByUser: like ? true : false,  // If like exists, user has liked the server
                        reservers,
                    };
                })
            );
            return {servers: serversWithLikes, totalCount};
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }

    /** getting one server from the id */
    async getOneServer(id: string, signedUser: string): Promise<any> {
        try {
            const server =await this.serverModel.findById(id).populate('userId', 'fullName walletAddress email profileImage').exec();
            const userLike = await this.serverFollowModel.findOne({userId: signedUser, serverId: id});
            let userSubscribe = await this.subscriptionModel.findOne({userId:signedUser, serverId:id, status : true, startAt: { $lte: new Date() }, endAt: { $gte: new Date() },});
            const serverWithLike = {...server.toObject(), likedByUser: userLike ? true : false, isSubscribed : userSubscribe ? true : false}
            /** Fetch comments for the server */
            // const comments = await this.commentModel
            // .find({ serverId: id })
            // .populate('userId', 'fullName walletAddress email profileImage') // Populate user details
            // .populate({
            //         path: 'parentCommentId',
            //         select: 'content userId', // If you want parent comment details
            // })
            // .exec();
    
    
            return {serverWithLike};
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }

    /** getting user server */
    async getUserServer(userId: string): Promise<any> {
        return await this.serverModel.find({isDeleted: false, userId}).populate('userId', 'fullName walletAddress email profileImage').sort({ updatedAt: -1 }).exec();
    }

    /** get followings */
    async getFollowing(userId: string, signedUser: string): Promise<any> {
        try {
        const userFollowings = await this.serverFollowModel
        .find({ userId: userId })
        .populate('serverId', 'title image')
        .exec();
        const followingsWithFollowed = await Promise.all(
            userFollowings.map(async (userFollower) => {
            // Check if the user has followed this user
            const follow = await this.serverFollowModel.findOne({
                serverId: userFollower.serverId,
                userId: signedUser,
            });
        
            // Add isFollowed to the userFollower object
            return {
                ...userFollower.toObject(),
                isFollowed: follow ? true : false,  
            };
            })
        );
        return followingsWithFollowed;
        } catch (error) {
        if (error.name === 'CastError' && error.kind === 'ObjectId') {
            throw new BadRequestException('Invalid userId format. Please provide a valid ObjectId.');
        }
        throw error;
        }
    }

    /** like a server */
    async likeServer(serverId: string, userId: string): Promise<any> {
        try {
            /** check if already liked */
            let userLike = await this.serverFollowModel.findOne({userId, serverId});
            if (!userLike) { /** add new like to a server */
                userLike = new this.serverFollowModel({userId, serverId});
                await userLike.save();
                /** increase the server like count */
                await this.serverModel.findOneAndUpdate({_id: serverId}, { $inc: { followsCount: 1 } });
                return true;
            } else { /** remove new like to a server */
                throw new BadRequestException('You already like this server');
            }
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid serverId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }

    /** getting server likers */
    async getLikers(serverId: string, signedUser: string): Promise<any> {
        try {
            return this.serverFollowModel.aggregate([
                {
                    $match: { serverId: new Types.ObjectId(serverId) },
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'userId',
                        foreignField: '_id',
                        as: 'likerDetails',
                    },
                },
                {
                    $unwind: '$likerDetails',
                },
                {
                    $lookup: {
                        from: 'userfollows',
                        let: { likerId: '$userId', loggedInUserId: new Types.ObjectId(signedUser) },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ['$follower', '$$loggedInUserId'] },
                                            { $eq: ['$following', '$$likerId'] },
                                        ],
                                    },
                                },
                            },
                        ],
                        as: 'isFollowed',
                    },
                },
                {
                    $addFields: {
                        isFollowed: { $cond: { if: { $gt: [{ $size: '$isFollowed' }, 0] }, then: true, else: false } },
                    },
                },
                {
                    $project: {
                        _id: 0,
                        userId: '$likerDetails._id',
                        fullName: '$likerDetails.fullName',
                        email: '$likerDetails.email',
                        walletAddress: '$likerDetails.walletAddress',
                        profileImage: '$likerDetails.profileImage',
                        isFollowed: 1,
                    },
                },
            ]).exec();
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid serverId or signedUserId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }

    /** unlike a server */
    async unlikeServer(serverId: string, userId: string): Promise<any> {
        try {
            /** check if already liked */
            let userLike = await this.serverFollowModel.findOne({userId, serverId});
            if (userLike) {
                await this.serverFollowModel.findOneAndDelete({userId, serverId});
                await this.serverModel.findOneAndUpdate({_id: serverId}, { $inc: { followsCount: -1 } })
                return true;
            } else {
                throw new NotFoundException('Like relationship not found');
            }
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid serverId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }

    /** subscribe a server */
    async subscribeServer(serverId: string, subscribeDto: SubscribeDto, userId: string): Promise<any> {
        try {
            const { type } = subscribeDto;
            const now = new Date();
            const after1month = new Date();
            after1month.setMonth(now.getMonth() + 1);
            let userSubscribe = await this.subscriptionModel.findOne({userId, serverId, type,status : true, startAt: { $lte: now }, endAt: { $gte: now },});
            let server = await this.serverModel.findById(serverId);
            if (!userSubscribe && server) {
                userSubscribe = new this.subscriptionModel({userId, serverId, type, status : true, startAt : now, endAt : after1month });
                await userSubscribe.save();
                return {...userSubscribe.toObject(), image : server.image};
            } else {
                throw new BadRequestException('You already subscribe this server');
            }
        } catch (error) {
            if (error.name === 'CastError' && error.kind === 'ObjectId') {
        throw new BadRequestException('Invalid serverId format. Please provide a valid ObjectId.');
      }
      throw error;
        }
    }
        
    async createChannel(serverId: string, dto: CreateChannelDto) {
        const server = await this.serverModel.findById(serverId);
        if (!server) throw new NotFoundException('Server not found');

        server.channels.push({ ...dto, createdAt: new Date() });
        await server.save();
        return server.channels[server.channels.length - 1];
    }

    async getChannels(serverId: string) {
        const server = await this.serverModel.findById(serverId);
        if (!server) throw new NotFoundException('Server not found');
        return server.channels;
    }

    async updateChannel(serverId: string, channelId: string, dto: UpdateChannelDto) {
        const server = await this.serverModel.findById(serverId);
        if (!server) throw new NotFoundException('Server not found');

        const channel = server.channels.id(channelId);
        if (!channel) throw new NotFoundException('Channel not found');

        Object.assign(channel, dto);
        await server.save();
        return channel;
    }

    async deleteChannel(serverId: string, channelId: string) {
    const server = await this.serverModel.findById(serverId);
    if (!server) throw new NotFoundException('Server not found');

    const channel = server.channels.id(channelId);
    if (!channel) throw new NotFoundException('Channel not found');

    channel.deleteOne();
    await server.save();
    return channel;
    }
}
