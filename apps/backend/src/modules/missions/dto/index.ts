import { IsString, IsNumber, IsOptional, Min, Max, IsEnum, IsArray } from 'class-validator';

// Re-export CreateMissionDto from its own file
export { CreateMissionDto } from './create-mission.dto';

export enum MissionStatusFilter {
  DRAFT = 'DRAFT',
  OPEN = 'OPEN',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
}

export class UpdateMissionDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @Min(0.01)
  @IsOptional()
  budget?: number;

  @IsNumber()
  @Min(5)
  @IsOptional()
  duration?: number;

  @IsNumber()
  @Min(100)
  @IsOptional()
  radius?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  maxExecutors?: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class SearchMissionDto {
  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @IsOptional()
  budgetMin?: number;

  @IsNumber()
  @IsOptional()
  budgetMax?: number;

  @IsNumber()
  @IsOptional()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsNumber()
  @IsOptional()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsNumber()
  @Min(100)
  @IsOptional()
  radiusKm?: number; // converted to meters

  @IsEnum(MissionStatusFilter)
  @IsOptional()
  status?: MissionStatusFilter;

  @IsNumber()
  @Min(0)
  @IsOptional()
  skip?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  take?: number;
}

export class AssignMissionDto {
  // Executor ID will come from JWT, so no need to pass it
  // This DTO can be extended if needed for future fields
}

export class SubmitEvidenceDto {
  @IsString()
  submissionUrl: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateMissionStatusDto {
  @IsEnum(MissionStatusFilter)
  status: MissionStatusFilter;

  @IsString()
  @IsOptional()
  reason?: string;
}
