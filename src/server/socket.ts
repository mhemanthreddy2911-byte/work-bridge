// Socket.io server for real-time chat & Profile ID calling signaling
// Run standalone: npx tsx src/server/socket.ts

import { Server as HttpServer } from 'http'
import { Server as IOServer, Socket } from 'socket.io'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'workbridge-dev-secret'
const PORT = parseInt(process.env.SOCKET_PORT || '3001', 10)

interface AuthPayload {
  userId: string
  profileId: string
  email: string
  role: string
}

const userSockets = new Map<string, string>() // userId -> socketId
const profileSockets = new Map<string, string>() // profileId -> socketId

export function createSocketServer(httpServer: HttpServer) {
  const io = new IOServer(httpServer, {
    cors: {
      origin: process.env.APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    path: '/socket.io',
  })

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const payload = jwt.verify(token, JWT_SECRET) as AuthPayload
      ;(socket as any).user = payload
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user as AuthPayload
    const { userId, profileId } = user
    userSockets.set(userId, socket.id)
    profileSockets.set(profileId, socket.id)
    socket.join(`user:${userId}`)
    socket.join(`profile:${profileId}`)

    console.log(`[Socket] User connected: ${profileId} (${socket.id})`)

    // Join a job/booking room for scoped messaging
    socket.on('join:booking', (bookingId: string) => {
      socket.join(`booking:${bookingId}`)
    })

    socket.on('leave:booking', (bookingId: string) => {
      socket.leave(`booking:${bookingId}`)
    })

    // Send a chat message
    socket.on('message:send', (data: { receiverId: string; receiverProfileId: string; content: string; jobId?: string; bookingId?: string; type?: string; attachmentUrl?: string }) => {
      const receiverSocketId = userSockets.get(data.receiverId) || profileSockets.get(data.receiverProfileId)
      const payload = {
        ...data,
        senderId: userId,
        senderProfileId: profileId,
        createdAt: new Date().toISOString(),
      }
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('message:received', payload)
      }
      // Broadcast to booking room if applicable
      if (data.bookingId) {
        io.to(`booking:${data.bookingId}`).emit('message:received', payload)
      }
    })

    // Typing indicator
    socket.on('typing:start', (data: { receiverId: string }) => {
      const toId = userSockets.get(data.receiverId)
      if (toId) io.to(toId).emit('typing:start', { senderProfileId: profileId })
    })
    socket.on('typing:stop', (data: { receiverId: string }) => {
      const toId = userSockets.get(data.receiverId)
      if (toId) io.to(toId).emit('typing:stop', { senderProfileId: profileId })
    })

    // Call signaling
    socket.on('call:initiate', (data: { receiverProfileId: string; bookingId?: string }) => {
      const toId = profileSockets.get(data.receiverProfileId)
      if (toId) {
        io.to(toId).emit('call:incoming', {
          callerProfileId: profileId,
          callerId: userId,
          bookingId: data.bookingId,
          createdAt: new Date().toISOString(),
        })
      }
    })

    socket.on('call:accept', (data: { callerProfileId: string }) => {
      const toId = profileSockets.get(data.callerProfileId)
      if (toId) io.to(toId).emit('call:accepted', { receiverProfileId: profileId })
    })

    socket.on('call:decline', (data: { callerProfileId: string }) => {
      const toId = profileSockets.get(data.callerProfileId)
      if (toId) io.to(toId).emit('call:declined', { receiverProfileId: profileId })
    })

    socket.on('call:end', (data: { otherProfileId: string; durationSeconds: number }) => {
      const toId = profileSockets.get(data.otherProfileId)
      if (toId) io.to(toId).emit('call:ended', { durationSeconds: data.durationSeconds })
    })

    // WebRTC signaling relay
    socket.on('signal:offer', (data: { targetProfileId: string; sdp: string }) => {
      const toId = profileSockets.get(data.targetProfileId)
      if (toId) io.to(toId).emit('signal:offer', { fromProfileId: profileId, sdp: data.sdp })
    })
    socket.on('signal:answer', (data: { targetProfileId: string; sdp: string }) => {
      const toId = profileSockets.get(data.targetProfileId)
      if (toId) io.to(toId).emit('signal:answer', { fromProfileId: profileId, sdp: data.sdp })
    })
    socket.on('signal:ice-candidate', (data: { targetProfileId: string; candidate: any }) => {
      const toId = profileSockets.get(data.targetProfileId)
      if (toId) io.to(toId).emit('signal:ice-candidate', { fromProfileId: profileId, candidate: data.candidate })
    })

    // SOS alert
    socket.on('sos:alert', (data: { bookingId: string; location: any }) => {
      io.emit('sos:received', {
        senderProfileId: profileId,
        senderId: userId,
        bookingId: data.bookingId,
        location: data.location,
        createdAt: new Date().toISOString(),
      })
    })

    socket.on('disconnect', () => {
      userSockets.delete(userId)
      profileSockets.delete(profileId)
      console.log(`[Socket] User disconnected: ${profileId}`)
    })
  })

  return io
}

if (require.main === module) {
  const httpServer = new HttpServer()
  createSocketServer(httpServer)
  httpServer.listen(PORT, () => {
    console.log(`[Socket.io] Listening on port ${PORT}`)
  })
}
