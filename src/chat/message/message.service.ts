// message.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message } from './interfaces/message.interface';

@Injectable()
export class MessageService {
  constructor(
    @InjectModel('Message') private readonly messageModel: Model<Message>,
  ) {}

  async create(channelId: string, userId: string, message: string): Promise<Message> {
    const created = new this.messageModel({ channelId, userId, message });
    return created.save();
  }

  async findByRoom(channelId: string): Promise<Message[]> {
    return this.messageModel
      .find({ channelId, isDeleted: false })
      .populate('userId', 'fullName profileImage') // optional: populate user info
      .sort({ createdAt: 1 })
      .exec();
  }
  async markAsRead(messageId: string, userId: string): Promise<Message | null> {
    return this.messageModel.findByIdAndUpdate(
      messageId,
      { $addToSet: { readBy: userId } }, // avoids duplicates
      { new: true }
    );
  }

}
