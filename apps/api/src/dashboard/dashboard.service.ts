import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary() {
    const [members, activeMembers, committees, activitiesPending, activitiesRealized, activitiesNotRealized, meetings, notifications] = await Promise.all([
      this.prisma.member.count(),
      this.prisma.member.count({ where: { status: 'ACTIVE' } }),
      this.prisma.committee.count(),
      this.prisma.activity.count({ where: { executionStatus: 'PENDING' } }),
      this.prisma.activity.count({ where: { executionStatus: 'REALIZED' } }),
      this.prisma.activity.count({ where: { executionStatus: 'NOT_REALIZED' } }),
      this.prisma.meeting.count({ where: { status: 'SCHEDULED' } }),
      this.prisma.notification.count({ where: { status: 'UNREAD' } }),
    ]);
    return { members, activeMembers, committees, activitiesPending, activitiesRealized, activitiesNotRealized, meetings, notifications };
  }
}
