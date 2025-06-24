import {
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    WebSocketGateway,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { MessageService } from './message/message.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor(
  private readonly messageService: MessageService,
) {}
  
    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('join-room')
    async handleJoinRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
        client.join(room);
        console.log(`Client ${client.id} joined room ${room}`);

        const history = await this.messageService.findByRoom(room);
        client.emit('chat-history', history);
    }


    @SubscribeMessage('send-message')
    async handleSendMessage(
        @MessageBody() data: { room: string; user : any, message: string },
        @ConnectedSocket() client: Socket,
    ) {
        const newMessage = await this.messageService.create(data.room, data.user.id, data.message);
        if(newMessage){
            client.to(data.room).emit('receive-message', data.user, data.message, newMessage._id);
            console.log(`Client ${client.id} sent to room ${data.room} : ${data.message}`);
        }
    }

    @SubscribeMessage('mark-as-read')
    async handleMarkAsRead(
        @MessageBody() data: { messageId: string; userId: string },
        @ConnectedSocket() client: Socket,
    ) {
        console.log(`Client ${client.id} read ${data.userId} : ${data.messageId}`);
        await this.messageService.markAsRead(data.messageId, data.userId);
    }

}
