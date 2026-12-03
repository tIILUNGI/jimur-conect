import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ActivityExecutionStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  list(committeeId?: string) {
    return this.prisma.activity.findMany({
      where: committeeId ? { committeeId } : undefined,
      orderBy: [{ plannedDate: 'desc' }, { createdAt: 'desc' }],
      include: { committee: { select: { id: true, name: true } } },
    });
  }

  async get(id: string) {
    const a = await this.prisma.activity.findUnique({
      where: { id },
      include: { committee: true, history: { orderBy: { createdAt: 'desc' }, include: { changedBy: { select: { id: true, fullName: true } } } }, attachments: true },
    });
    if (!a) throw new NotFoundException('Actividade não encontrada.');
    return a;
  }

  async create(dto: any, actorId?: string) {
    const activity = await this.prisma.activity.create({
      data: {
        committeeId: dto.committeeId,
        title: dto.title,
        type: dto.type,
        description: dto.description,
        objective: dto.objective,
        target: dto.target,
        plannedDate: dto.plannedDate ? new Date(dto.plannedDate) : null,
        location: dto.location,
        theme: dto.theme,
        preacher: dto.preacher,
        responsible: dto.responsible,
        observations: dto.observations,
        executionStatus: 'PENDING', // obrigatório
        reviewStatus: 'DRAFT',
        createdBy: actorId,
      },
      include: { committee: true },
    });
    await this.prisma.activityStatusHistory.create({
      data: { activityId: activity.id, previousStatus: null, newStatus: 'PENDING', previousReview: null, newReview: 'DRAFT', changedById: actorId, reason: 'Criação da actividade' },
    });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_CREATED', entityType: 'Activity', entityId: activity.id, metadata: { committeeId: dto.committeeId } });
    return activity;
  }

  async update(id: string, dto: any, actorId?: string) {
    const existing = await this.get(id);
    const data: any = { ...dto };
    if (dto.plannedDate) data.plannedDate = new Date(dto.plannedDate);
    const a = await this.prisma.activity.update({ where: { id }, data, include: { committee: true } });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_UPDATED', entityType: 'Activity', entityId: id });
    return a;
  }

  async changeExecutionStatus(id: string, dto: any, actorId?: string) {
    const activity = await this.get(id);
    const next = dto.status as ActivityExecutionStatus;

    if (next === 'REALIZED') {
      if (!dto.effectiveDate) throw new BadRequestException('Data efectiva é obrigatória para actividade realizada.');
      if (!dto.resultSummary || !String(dto.resultSummary).trim()) throw new BadRequestException('Resumo/resultado é obrigatório para actividade realizada.');
      if (dto.objectiveCompletion === undefined || dto.objectiveCompletion === null) throw new BadRequestException('Grau de cumprimento (0-100) é obrigatório para actividade realizada.');
    }
    if (next === 'NOT_REALIZED') {
      if (!dto.nonRealizationReason || !String(dto.nonRealizationReason).trim()) throw new BadRequestException('Justificação é obrigatória para actividade não realizada.');
    }

    const data: any = { executionStatus: next };
    if (dto.effectiveDate) data.effectiveDate = new Date(dto.effectiveDate);
    if (dto.resultSummary !== undefined) data.resultSummary = dto.resultSummary;
    if (dto.objectiveCompletion !== undefined) data.objectiveCompletion = dto.objectiveCompletion;
    if (dto.nonRealizationReason !== undefined) data.nonRealizationReason = dto.nonRealizationReason;
    if (next === 'PENDING') { data.nonRealizationReason = null; }

    const updated = await this.prisma.activity.update({ where: { id }, data, include: { committee: true } });
    await this.prisma.activityStatusHistory.create({
      data: {
        activityId: id,
        previousStatus: activity.executionStatus,
        newStatus: next,
        previousReview: activity.reviewStatus,
        newReview: activity.reviewStatus,
        reason: dto.nonRealizationReason || null,
        resultSummary: dto.resultSummary || null,
        objectiveCompletion: dto.objectiveCompletion ?? null,
        changedById: actorId,
      },
    });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_EXECUTION_STATUS_CHANGED', entityType: 'Activity', entityId: id, metadata: { from: activity.executionStatus, to: next } });
    return updated;
  }

  async changeReviewStatus(id: string, dto: any, actorId?: string) {
    const activity = await this.get(id);
    const updated = await this.prisma.activity.update({ where: { id }, data: { reviewStatus: dto.reviewStatus }, include: { committee: true } });
    await this.prisma.activityStatusHistory.create({
      data: {
        activityId: id, previousStatus: activity.executionStatus, newStatus: activity.executionStatus,
        previousReview: activity.reviewStatus, newReview: dto.reviewStatus, reason: dto.reason, changedById: actorId,
      },
    });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_REVIEW_STATUS_CHANGED', entityType: 'Activity', entityId: id, metadata: { from: activity.reviewStatus, to: dto.reviewStatus } });
    return updated;
  }

  async reportByCommittee(committeeId: string) {
    const activities = await this.prisma.activity.findMany({ where: { committeeId }, orderBy: { plannedDate: 'asc' } });
    return {
      planned: activities.filter((a) => a.type === 'PLANNED'),
      realized: activities.filter((a) => a.executionStatus === 'REALIZED'),
      notRealized: activities.filter((a) => a.executionStatus === 'NOT_REALIZED'),
      additional: activities.filter((a) => a.type === 'ADDITIONAL'),
    };
  }
}
