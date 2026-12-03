import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}
  listForUser(userId: string) { return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 }); }
  async markRead(userId: string, id: string) { return this.prisma.notification.updateMany({ where: { id, userId }, data: { status: 'READ', readAt: new Date() } }); }
  async markAllRead(userId: string) { return this.prisma.notification.updateMany({ where: { userId, status: 'UNREAD' }, data: { status: 'READ', readAt: new Date() } }); }
}
