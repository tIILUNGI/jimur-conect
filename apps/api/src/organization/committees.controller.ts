import { Body, Controller, Delete, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { OrganizationService } from './organization.service';
import { CreateCommitteeDto, UpdateCommitteeDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('committees')
export class CommitteesController {
  constructor(private svc: OrganizationService) {}
  @Get() @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW) list() { return this.svc.listCommittees(); }
  @Post() @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) create(@Body() dto: CreateCommitteeDto, @CurrentUser() u: AuthUser) { return this.svc.createCommittee(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateCommitteeDto, @CurrentUser() u: AuthUser) { return this.svc.updateCommittee(id, dto, u.id); }
  @Delete(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) remove(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.removeCommittee(id, u.id); }
}
