import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Body() createPostDto: CreatePostDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 8000000 }),
          new FileTypeValidator({ fileType: 'image' }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    console.log(file);
    console.log(createPostDto);
    return this.postsService.create(
      file.originalname,
      file.buffer,
      createPostDto,
    );
  }

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Get('user/:id')
  findAllByUserID(@Param('id') id: string) {
    return this.postsService.findAllByUserId(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(id, updatePostDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.postsService.remove(id);
  }

  @Patch('like/:id')
  like(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.like(id, updatePostDto.userId);
  }

  @Patch(':id')
  comment(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.comment(
      id,
      updatePostDto.userId,
      updatePostDto.body,
    );
  }
}
