import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}
  list() { return this.prisma.report.findMany({ orderBy: { createdAt: 'desc' }, include: { committee: true, createdBy: { select: { id: true, fullName: true } } } }); }
  create(dto: any, actorId?: string) { return this.prisma.report.create({ data: { ...dto, createdById: actorId, periodStart: dto.periodStart ? new Date(dto.periodStart) : null, periodEnd: dto.periodEnd ? new Date(dto.periodEnd) : null } }); }
  get(id: string) { return this.prisma.report.findUnique({ where: { id }, include: { committee: true } }); }
}
