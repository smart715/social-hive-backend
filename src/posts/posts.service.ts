import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import {PrismaClient} from "@prisma/client";

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaClient) {}

  create(createPostDto: CreatePostDto) {
    return this.prisma.post.create({data: createPostDto});
  }

  findAll() {
    return this.prisma.post.findMany();
  }

  findAllByUserId(userId: string) {
    return this.prisma.post.findMany({where: {userId: userId}});
  }

  findOne(id: string) {
    return this.prisma.post.findUnique({where: {id: id}});
  }

  update(id: string, updatePostDto: UpdatePostDto) {
    return this.prisma.post.update({
      where: {id: id},
      data: updatePostDto
    });
  }

  remove(id: string) {
    return this.prisma.post.delete({where: {id: id}});
  }

  async like(postId: string, userId: string) {
    const likeCheck = await this.prisma.like.findUnique({where: {id: postId, userId: userId}});

    if (likeCheck) {
      return this.prisma.like.delete({where: {id: postId, userId: userId}});
    }

    return this.prisma.post.update({
      where: {id: postId},
      data: {
        likes: {
          create: {
            userId: userId,
          }
        }
      }
    });
  }

  comment(postId: string, userId: string, body: string) {
    return this.prisma.post.update({
      where: {id: postId},
      data: {
        comments: {
          create: {
            userId: userId,
            body: body
          }
        }
      }
    });
  }
}
