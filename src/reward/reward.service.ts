import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Reward } from './schemas/reward.schema';
import { PostsService } from 'src/posts/posts.service';
import { LikePost } from 'src/posts/interfaces/like.interface';
import { Comment } from 'src/comments/schemas/comment.schema';
import { Post } from 'src/posts/interfaces/post.interface';
import { RewardClaim } from './schemas/rewardClaim.schema';
import { RewardDetail } from './schemas/rewardDetail.schema';
import {solidityPackedKeccak256, keccak256, parseUnits, Wallet, solidityPacked } from 'ethers';
import { SubmitClaimDto } from './dto/submitClaim.dto';

@Injectable()
export class RewardService {
  constructor(
		@InjectModel('Reward') private readonly rewardModel: Model<Reward>,
		@InjectModel('RewardDetail') private readonly rewardDetailModel: Model<RewardDetail>,
		@InjectModel('RewardClaim') private readonly rewardClaimModel: Model<RewardClaim>,
		@InjectModel('LikePost') private readonly likePostModel: Model<LikePost>,
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		@InjectModel('Post') private readonly postModel: Model<Post>,
		private readonly postService: PostsService,
	) {}

	async calculateRewards(): Promise<void> {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
		const fromTime = sixHoursAgo;
		const toTime = new Date(Date.now());
		/** getting the last reward round */
		const lastReward = await this.rewardModel.findOne().sort({createdAt: - 1});
    const rewardRound = lastReward ? lastReward.rewardRound + 1 : 1;
    console.log("rewardRound", rewardRound)
    // Fetch posts created/updated in the last 6 hours
    const posts = await this.postService.getPostsSince(sixHoursAgo);

    const rewardDetailData = await Promise.all(
      posts.map(async (post) => {
        // Count likes in the last 6 hours
        const likesCount = await this.likePostModel.countDocuments({
          postId: post._id,
          createdAt: { $gte: sixHoursAgo },
        });

        // Count comments in the last 6 hours
        const commentsCount = await this.commentModel.countDocuments({
          postId: post._id,
          createdAt: { $gte: sixHoursAgo },
        });

        // Count reposts in the last 6 hours
        const repostsCount = await this.postModel.countDocuments({
          repostId: post._id,
          createdAt: { $gte: sixHoursAgo },
        });

        const score = Number(process.env.COMMENT_WEIGHT) * commentsCount + 
                      Number(process.env.LIKE_WEIGHT) * likesCount + 
                      Number(process.env.REPOST_WEIGHT) * repostsCount;
        if (score > 0) {
          return {
            userId: post.userId,
            postId: post._id,
            commentsCount,
            likesCount,
            repostsCount,
            score,
            rewardRound,
          };
        }
        return null;
      }),
    );
    // Filter out null values
    const filteredRewardDetailData = rewardDetailData.filter((item) => item !== null);

    // Insert only valid reward data
    if (filteredRewardDetailData.length > 0) {
      await this.rewardDetailModel.insertMany(filteredRewardDetailData);
    }

    /** calculate the user ranking and reward amount */
    const userScores = await this.rewardDetailModel.aggregate([
      { $match: { rewardRound, score: {$gt: 0} } },
      {
        $group: {
          _id: "$userId",
          totalScore: { $sum: "$score" }
        }
      },
      { $sort: { totalScore: -1 } } // Sort by score in descending order
    ]);
    const totalUsers = userScores.length;
    const rewardData = userScores.map((user, index) => ({
        userId: user._id,
        totalScore: user.totalScore,
        ranking: index + 1, // Rank is index + 1 (1-based ranking)
        totalReward: this.calculateReward(index + 1, totalUsers), // Custom function to distribute rewards
        fromTime,
        toTime,
        rewardRound
    }));
    await this.rewardModel.insertMany(rewardData);
  }

  /** getting user's total reward */
	async getUserTotalReward(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid userId');
    }
    try {
      /** check user's last claimed round */
      const lastClaimed = await this.rewardClaimModel.findOne({userId}).sort({rewardRound: -1}).exec();
      const lastClaimedRound = lastClaimed ? lastClaimed.rewardRound : 0;
      const lastRewardRound = await this.rewardModel.findOne({userId: new Types.ObjectId(userId)}).sort({createdAt: -1}).exec();
  
      if (lastRewardRound && lastClaimedRound >= lastRewardRound.rewardRound || !lastRewardRound) {
        return {
          totalAmount: 0,
          totalScore: 0,
          nonce: lastClaimedRound
        }
      }
  
      const result = await this.rewardModel.aggregate([
        { $match: { userId: new Types.ObjectId(userId), rewardRound: {$gt: lastClaimedRound} } },
        { $group: { _id: null, totalAmount: { $sum: '$totalReward' }, totalScore: { $sum: '$totalScore'} } },
      ]);
      /** getting the last reward round for user */
      const rank = await this.getUserCurrentRank(userId);
      return {
        totalAmount: result.length > 0 ? parseFloat(result[0].totalAmount.toFixed(3)) : 0, 
        totalScore: result.length > 0 ? result[0].totalScore : 0, 
        nonce: lastRewardRound.rewardRound,
        rank
      };
    } catch (error) {
      console.log(error)
    }
	}

  /** get admin signature */
  async getAdminSignature(userId: string) {
    const rewardData = await this.getUserTotalReward(userId);
    if (rewardData.totalAmount == 0) {
      throw new BadRequestException("User doesn't have claimable amount");
    }
    const wallet = new Wallet(process.env.PRIVATE_KEY);
    /** getting user's claimable amount */
    const messageHash = solidityPackedKeccak256(
      ["string", "uint256", "uint256"],
      [userId.toString(), parseUnits(String(rewardData.totalAmount), 18).toString(), rewardData.nonce]
    );
    const ethSignedMessageHash = keccak256(
      solidityPacked(["string", "bytes32"], ["\x19Ethereum Signed Message:\n32", messageHash])
    );
    
    return await wallet.signingKey.sign(ethSignedMessageHash).serialized;
  }

  /** get leaderboard */
  async getLeaderboard(pageNum: number, pageSize: number) {
    const pipeline: any = [
      {
        $group: {
          _id: '$userId',
          totalScore: { $sum: '$totalScore' }
        }
      },
      {
        $lookup: {
          from: 'users', // Assuming your user collection name is 'users'
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user' // Convert array result from lookup to object
      },
      {
        $sort: { totalScore: -1 } // Sort by highest totalScore
      },
      {
        $setWindowFields: {
          sortBy: { totalScore: -1 },
          output: {
            rank: { $rank: {} }
          }
        }
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          totalScore: 1,
          email: '$user.email', // Assuming users have a "username" field
          fullName: '$user.fullName',
          profileImage: '$user.profileImage',
          rank: 1
        }
      }
    ];
    const total = await this.rewardModel.aggregate(pipeline);
    console.log(total.length);
    pipeline.push({$skip: (pageNum - 1) * pageSize});
    pipeline.push({$limit: pageSize * 1});
    const data = await this.rewardModel.aggregate(pipeline);
    return {totalCount: total.length, data}
  }

  async submitClaim(userId, submitClaimDto: SubmitClaimDto) {
    let claimHistory = await this.rewardClaimModel.findOne({transactionHash: submitClaimDto.transactionHash});
    if (claimHistory) {
      return false;
    }
    claimHistory = new this.rewardClaimModel({...submitClaimDto, userId});
    return await claimHistory.save();
  }

  /** Reward distribution function */
  private calculateReward(rank: number, totalUsers: number): number {
    const sumOfRanks = (totalUsers * (totalUsers + 1)) / 2; // Formula for sum of first N natural numbers
    const totalRewardPool = Number(process.env.TOTAL_REWARD_POOL) || 10;
    return (totalRewardPool * totalUsers * (totalUsers - rank + 1)) / sumOfRanks; ; // Example formula
  }

  /** getting the current reward round */
  private async getLatestRewardRound() {
    const latestReward = await this.rewardModel.findOne().sort({createdAt: -1}).exec();
    return latestReward ? latestReward.rewardRound : 0;
  }

  private async getUserRank(userId: string, rewardRound: number): Promise<number | null> {
    const rankings = await this.rewardModel
      .find({ rewardRound })
      .sort({ totalScore: -1 }) // Sort in descending order
      .select('_id userId totalScore') // Select only necessary fields
      .lean(); // Convert to plain JS object for better performance

    const rank = rankings.findIndex(r => r.userId.toString() === userId) + 1;

    return rank > 0 ? rank : null; // Return null if user is not found
  }

  private async getUserCurrentRank(userId) {
    const startCurrentReward = await this.rewardModel.findOne().sort({createdAt: -1}).exec();
    const fromTime = startCurrentReward.toTime;
		const toTime = new Date(Date.now());
    const posts = await this.postService.getPostsSince(fromTime);

    const rewardDetailData = await Promise.all(
      posts.map(async (post) => {
        // Count likes in the last 6 hours
        const likesCount = await this.likePostModel.countDocuments({
          postId: post._id,
          createdAt: { $gte: fromTime },
        });

        // Count comments in the last 6 hours
        const commentsCount = await this.commentModel.countDocuments({
          postId: post._id,
          createdAt: { $gte: fromTime },
        });

        // Count reposts in the last 6 hours
        const repostsCount = await this.postModel.countDocuments({
          repostId: post._id,
          createdAt: { $gte: fromTime },
        });

        const score = 
          Number(process.env.COMMENT_WEIGHT) * commentsCount + 
          Number(process.env.LIKE_WEIGHT) * likesCount + 
          Number(process.env.REPOST_WEIGHT) * repostsCount;

        if (score > 0) {
          return {
            userId: post.userId.toString(),  // Ensure it's a string for aggregation
            postId: post._id,
            commentsCount,
            likesCount,
            repostsCount,
            score,
          };
        }
        return null;
      }),
    );

    // Filter out null values
    const filteredRewardDetailData = rewardDetailData.filter((item) => item !== null);

    // Aggregate the user scores **without saving to the database**
    const userScores = Object.values(
      filteredRewardDetailData.reduce((acc, item) => {
        if (!acc[item.userId]) {
          acc[item.userId] = { userId: item.userId, totalScore: 0 };
        }
        acc[item.userId].totalScore += item.score;
        return acc;
      }, {})
    ).sort((a: any, b: any) => b.totalScore - a.totalScore); // Sort in descending order

    // Find the rank (1-based index)
    const userRank = userScores.findIndex((user: any) => user.userId === userId) + 1;
    return userRank;
  }
}
