import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CommitteesController } from './committees.controller';
import { ClassesController } from './classes.controller';
import { LeadershipController } from './leadership.controller';

@Module({
  controllers: [CommitteesController, ClassesController, LeadershipController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
