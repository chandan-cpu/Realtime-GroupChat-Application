import express from 'express';
import { Socket } from 'node:dgram';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

const app = express();
const server = createServer(app);

const io = new Server(server,{
    cors:{
        origin:'*',
    }
});
const ROOM='group';

io.on('connection', async (Socket)=>{
    console.log('a user connected',Socket.id)
    Socket.on('joinRoom',async (userName)=>{
        console.log(`${userName} joined the room`);

        //To join the room
        await Socket.join(ROOM);

        //send  notice to all users in the room
        // io.to(ROOM).emit('roomNotice',userName);

        //Broducast when a user connects only see to other users not to me
        Socket.broadcast.to(ROOM).emit('roomNotice',userName);

        Socket.on('chatMessage',(msg)=>{
            //server emit then client recieved
            Socket.to(ROOM).emit('chatMessage',msg);

        })
        Socket.on('typing',userName=>{
            Socket.to(ROOM).emit('typing',userName);
        })

        Socket.on('stopTyping',userName=>{
            Socket.to(ROOM).emit('stopTyping',userName);
        })
    });
});



app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});

server.listen(3000, () => {
  console.log('server running at http://localhost:3000');
});