import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
    ApiBearerAuth,
    ApiHeader,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags
} from '@nestjs/swagger';
import { SubscribeDto } from './dto/subscribe.dto';

// import { CommentsService } from 'src/comments/comments.service';
import { SignedUserDto } from 'src/users/dto/signed-user.dto';
import { GetServerDto } from './dto/get-server.dto';
import { ServersService } from './servers.service';

@ApiTags('Servers')
@Controller('servers')
export class ServersController {
    constructor(
        private readonly serversService: ServersService,
        // private readonly commentsService: CommentsService,
    ) { }

    /** get all server api */
    @Get()
    @HttpCode(HttpStatus.OK)
	@UseGuards(AuthGuard('jwt'))
    @ApiOperation({summary: 'Get All servers',})
    @ApiOkResponse({})
    async getAllServers(@Query() getServerDto: GetServerDto) {
        return await this.serversService.getAllServers(getServerDto);
    }

    /** get one server from id */
    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard('jwt'))
    @ApiOperation({summary: 'Get One server',})
    @ApiParam({name: 'id', description: 'id of server'})
    @ApiBearerAuth()
    @ApiHeader({
        name: 'x-token',
        description: 'the token we need for auth.'
    })
    @ApiOkResponse({})
    async getOneServer(@Param() params, @Request() req) {
        return await this.serversService.getOneServer(params.id, req.user._id);
    }

    /** like server */
    @Post(':serverId/like')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard('jwt'))
    @ApiOperation({ summary: 'Like a server' })
    @ApiParam({name: 'serverId', description: 'id of server'})
    @ApiBearerAuth()
    @ApiHeader({
        name: 'x-token',
        description: 'the token we need for auth.'
    })
    async likeServer(@Param() params, @Request() req) {
        return await this.serversService.likeServer(params.serverId, req.user._id);
    }

    /** getting likers */
    @Get(':serverId/likers')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'getting a server likers' })
    @ApiParam({name: 'serverId', description: 'id of server'})
    async likers(@Param() params, @Query() query: SignedUserDto) {
        return await this.serversService.getLikers(params.serverId, query.signedUser);
    }

    /** unlike server */
    @Post(':serverId/unlike')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard('jwt'))
    @ApiOperation({ summary: 'Unlike a server' })
    @ApiParam({name: 'serverId', description: 'id of server'})
    @ApiBearerAuth()
    @ApiHeader({
        name: 'x-token',
        description: 'the token we need for auth.'
    })
    async unlikeServer(@Param() params, @Request() req) {
        return await this.serversService.unlikeServer(params.serverId, req.user._id);
    }


    /** like server */
    @Post(':serverId/subscribe')
    @HttpCode(HttpStatus.OK)
    @UseGuards(AuthGuard('jwt'))
    @ApiOperation({ summary: 'Like a server' })
    @ApiParam({name: 'serverId', description: 'id of server'})
    @ApiBearerAuth()
    @ApiHeader({
        name: 'x-token',
        description: 'the token we need for auth.'
    })
    async subscribeServer(@Param() params, @Body() subscribeDto: SubscribeDto, @Request() req) {
        return await this.serversService.subscribeServer(params.serverId, subscribeDto, req.user._id);
    }

    /** getting all comments */
    // @Get(':serverId/comments')
    // @HttpCode(HttpStatus.OK)
    // @ApiOperation({ summary: 'Get All Comments' })
    // @ApiParam({name: 'serverId', description: 'id of server'})
    // async getComments(@Param() params, @Query() body: SignedUserDto) {
    //     return await this.commentsService.getComments(params.serverId, body.signedUser);
    // }


    private async compressImage(media): Promise<void> {
        console.log('Background task started...');
        
        // Simulate a long-running process
        await new Promise((resolve) => setTimeout(resolve, 5000));

        console.log('Background task completed!');
    }

    
}
