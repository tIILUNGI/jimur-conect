import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class OrganizationService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  // Committees
  listCommittees() { return this.prisma.committee.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { members: true, activities: true } } } }); }
  async createCommittee(dto: any, actorId?: string) {
    const c = await this.prisma.committee.create({ data: { name: dto.name, description: dto.description } });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_CREATED', entityType: 'Committee', entityId: c.id });
    return c;
  }
  async updateCommittee(id: string, dto: any, actorId?: string) {
    await this.ensureCommittee(id);
    const c = await this.prisma.committee.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_UPDATED', entityType: 'Committee', entityId: id });
    return c;
  }
  async removeCommittee(id: string, actorId?: string) {
    await this.ensureCommittee(id);
    await this.prisma.committee.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_DELETED', entityType: 'Committee', entityId: id });
    return { ok: true };
  }
  private async ensureCommittee(id: string) { if (!await this.prisma.committee.findUnique({ where: { id } })) throw new NotFoundException('Comissão não encontrada.'); }

  // Classes
  listClasses() { return this.prisma.classGroup.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { members: true } } } }); }
  async createClass(dto: any, actorId?: string) {
    const c = await this.prisma.classGroup.create({ data: { name: dto.name, description: dto.description } });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_CREATED', entityType: 'ClassGroup', entityId: c.id });
    return c;
  }
  async updateClass(id: string, dto: any, actorId?: string) {
    if (!await this.prisma.classGroup.findUnique({ where: { id } })) throw new NotFoundException('Classe não encontrada.');
    const c = await this.prisma.classGroup.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_UPDATED', entityType: 'ClassGroup', entityId: id });
    return c;
  }
  async removeClass(id: string, actorId?: string) {
    if (!await this.prisma.classGroup.findUnique({ where: { id } })) throw new NotFoundException('Classe não encontrada.');
    await this.prisma.classGroup.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_DELETED', entityType: 'ClassGroup', entityId: id });
    return { ok: true };
  }

  // Leadership
  listLeadership() {
    return this.prisma.leadershipAssignment.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
  }
  async createLeadership(dto: any, actorId?: string) {
    const l = await this.prisma.leadershipAssignment.create({
      data: {
        userId: dto.userId, title: dto.title, body: dto.body, mandate: dto.mandate,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        isActive: dto.isActive ?? true, notes: dto.notes,
      },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_CREATED', entityType: 'LeadershipAssignment', entityId: l.id });
    return l;
  }
  async updateLeadership(id: string, dto: any, actorId?: string) {
    if (!await this.prisma.leadershipAssignment.findUnique({ where: { id } })) throw new NotFoundException('Atribuição não encontrada.');
    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);
    const l = await this.prisma.leadershipAssignment.update({ where: { id }, data, include: { user: { select: { id: true, fullName: true, email: true } } } });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_UPDATED', entityType: 'LeadershipAssignment', entityId: id });
    return l;
  }
  async removeLeadership(id: string, actorId?: string) {
    if (!await this.prisma.leadershipAssignment.findUnique({ where: { id } })) throw new NotFoundException('Atribuição não encontrada.');
    await this.prisma.leadershipAssignment.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_DELETED', entityType: 'LeadershipAssignment', entityId: id });
    return { ok: true };
  }
}
