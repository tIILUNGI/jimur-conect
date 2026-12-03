import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { ActivityType, ActivityExecutionStatus, ActivityReviewStatus } from '@prisma/client';

export class CreateActivityDto {
  @IsString() committeeId!: string;
  @IsString() @MinLength(2) title!: string;
  @IsEnum(ActivityType) type!: ActivityType;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsString() target?: string;
  @IsOptional() @IsDateString() plannedDate?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsString() preacher?: string;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() observations?: string;
}

export class UpdateActivityDto {
  @IsOptional() @IsString() @MinLength(2) title?: string;
  @IsOptional() @IsEnum(ActivityType) type?: ActivityType;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsString() target?: string;
  @IsOptional() @IsDateString() plannedDate?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsString() preacher?: string;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() observations?: string;
}

export class ChangeExecutionStatusDto {
  @IsEnum(ActivityExecutionStatus) status!: ActivityExecutionStatus;
  @IsOptional() @IsDateString() effectiveDate?: string;
  @IsOptional() @IsString() resultSummary?: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) objectiveCompletion?: number;
  @IsOptional() @IsString() nonRealizationReason?: string;
}

export class ChangeReviewStatusDto {
  @IsEnum(ActivityReviewStatus) reviewStatus!: ActivityReviewStatus;
  @IsOptional() @IsString() reason?: string;
}
