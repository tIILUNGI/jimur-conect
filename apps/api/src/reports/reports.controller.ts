import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('reports')
export class ReportsController {
  constructor(private svc: ReportsService) {}
  @Get() @RequirePermissions(PERMISSIONS.REPORTS_VIEW) list() { return this.svc.list(); }
  @Get(':id') @RequirePermissions(PERMISSIONS.REPORTS_VIEW) get(@Param('id') id: string) { return this.svc.get(id); }
  @Post() @RequirePermissions(PERMISSIONS.REPORTS_MANAGE) create(@Body() dto: any, @CurrentUser() u: AuthUser) { return this.svc.create(dto, u.id); }
}
