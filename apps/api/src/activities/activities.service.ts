import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ActivityExecutionStatus } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  list(committeeId?: string, programId?: string) {
    return this.prisma.activity.findMany({
      where: { ...(committeeId ? { committeeId } : {}), ...(programId ? { programId } : {}) },
      orderBy: [{ plannedDate: 'desc' }, { createdAt: 'desc' }],
      include: { committee: { select: { id: true, name: true } }, program: { select: { id: true, title: true, type: true, year: true, semester: true } } },
    });
  }

  async get(id: string) {
    const a = await this.prisma.activity.findUnique({
      where: { id },
      include: { committee: true, program: true, history: { orderBy: { createdAt: 'desc' }, include: { changedBy: { select: { id: true, fullName: true } } } }, attachments: true },
    });
    if (!a) throw new NotFoundException('Actividade não encontrada.');
    return a;
  }

  async create(dto: any, actor?: { id: string; permissions?: string[] }) {
    const actorId = actor?.id;
    const canReview = !!actor?.permissions?.includes('activities.review') || !!actor?.permissions?.includes('users.manage');
    const initialReview = canReview ? 'VALIDATED' : 'SUBMITTED';

    const activity = await this.prisma.activity.create({
      data: {
        committeeId: dto.committeeId,
        programId: dto.programId || null,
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
        executionStatus: 'PENDING',
        reviewStatus: initialReview,
        createdBy: actorId,
      },
      include: { committee: true, program: true },
    });
    await this.prisma.activityStatusHistory.create({
      data: { activityId: activity.id, previousStatus: null, newStatus: 'PENDING', previousReview: null, newReview: initialReview, changedById: actorId, reason: canReview ? 'Criação/aprovação da actividade' : 'Criação da actividade - pendente de aprovação' },
    });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_CREATED', entityType: 'Activity', entityId: activity.id, metadata: { committeeId: dto.committeeId, reviewStatus: initialReview } });
    return activity;
  }

  async update(id: string, dto: any, actor?: { id: string; permissions?: string[] } | string) {
    const actorId = typeof actor === 'string' ? actor : actor?.id;
    await this.get(id);
    const data: any = { ...dto };
    if (dto.plannedDate) data.plannedDate = new Date(dto.plannedDate);
    if (dto.programId === '') data.programId = null;
    const a = await this.prisma.activity.update({ where: { id }, data, include: { committee: true, program: true } });
    await this.audit.log({ actorUserId: actorId, action: 'ACTIVITY_UPDATED', entityType: 'Activity', entityId: id });
    return a;
  }

  async changeExecutionStatus(id: string, dto: any, actor?: { id: string; permissions?: string[] } | string) {
    const actorId = typeof actor === 'string' ? actor : actor?.id;
    const activity = await this.get(id);
    const next = dto.status as ActivityExecutionStatus;

    if ((next === 'REALIZED' || next === 'NOT_REALIZED') && activity.reviewStatus !== 'VALIDATED') {
      throw new BadRequestException('A actividade deve ser aprovada pelo Secretário Executivo antes de ser marcada como realizada ou não realizada.');
    }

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

  async changeReviewStatus(id: string, dto: any, actor?: { id: string; permissions?: string[] } | string) {
    const actorId = typeof actor === 'string' ? actor : actor?.id;
    const activity = await this.get(id);
    const updated = await this.prisma.activity.update({ where: { id }, data: { reviewStatus: dto.reviewStatus }, include: { committee: true, program: true } });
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

  // Programs
  listPrograms() {
    return this.prisma.activityProgram.findMany({
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      include: { createdBy: { select: { id: true, fullName: true } }, _count: { select: { activities: true } } },
    });
  }

  async createProgram(dto: any, actor?: { id: string }) {
    if (dto.type === 'SEMESTRAL' && !dto.semester) throw new BadRequestException('Semestre é obrigatório para programa semestral.');
    const p = await this.prisma.activityProgram.create({
      data: {
        title: dto.title, type: dto.type, year: dto.year, semester: dto.type === 'SEMESTRAL' ? dto.semester : null,
        description: dto.description, status: dto.status || 'DRAFT', createdById: actor?.id,
      },
    });
    await this.audit.log({ actorUserId: actor?.id, action: 'ACTIVITY_PROGRAM_CREATED', entityType: 'ActivityProgram', entityId: p.id });
    return p;
  }

  async updateProgram(id: string, dto: any, actor?: { id: string }) {
    const existing = await this.prisma.activityProgram.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Programa não encontrado.');
    const data: any = { ...dto };
    if (dto.type === 'ANNUAL') data.semester = null;
    if (dto.type === 'SEMESTRAL' && dto.semester === undefined && !existing.semester) throw new BadRequestException('Semestre é obrigatório para programa semestral.');
    const p = await this.prisma.activityProgram.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actor?.id, action: 'ACTIVITY_PROGRAM_UPDATED', entityType: 'ActivityProgram', entityId: id });
    return p;
  }
}
