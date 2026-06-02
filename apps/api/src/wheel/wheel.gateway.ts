import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/wheel' })
export class WheelGateway {
  @WebSocketServer()
  server!: Server;

  emitRoundUpdate(payload: unknown) {
    this.server?.emit('round:update', payload);
  }

  emitSpinResult(payload: unknown) {
    this.server?.emit('round:spin', payload);
  }
}
