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
}
