import { IsString, IsNumber, IsOptional, Min, Max, IsArray } from 'class-validator';

export class CreateMissionDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @Min(0.01, { message: 'Budget must be greater than 0' })
  budget: number;

  @IsNumber()
  @Min(5, { message: 'Duration must be at least 5 minutes' })
  duration: number; // in minutes

  @IsNumber()
  @Min(-90, { message: 'Invalid latitude' })
  @Max(90, { message: 'Invalid latitude' })
  latitude: number;

  @IsNumber()
  @Min(-180, { message: 'Invalid longitude' })
  @Max(180, { message: 'Invalid longitude' })
  longitude: number;

  @IsNumber()
  @Min(100, { message: 'Radius must be at least 100 meters' })
  radius: number; // in meters

  @IsNumber()
  @Min(1, { message: 'Max executors must be at least 1' })
  maxExecutors: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];

  @IsString()
  @IsOptional()
  requirements?: string; // JSON stringified
}
