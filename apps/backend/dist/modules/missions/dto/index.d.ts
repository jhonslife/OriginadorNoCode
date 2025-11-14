export { CreateMissionDto } from './create-mission.dto';
export declare enum MissionStatusFilter {
    DRAFT = "DRAFT",
    OPEN = "OPEN",
    ASSIGNED = "ASSIGNED",
    IN_PROGRESS = "IN_PROGRESS",
    SUBMITTED = "SUBMITTED",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    DISPUTED = "DISPUTED"
}
export declare class UpdateMissionDto {
    title?: string;
    description?: string;
    category?: string;
    budget?: number;
    duration?: number;
    radius?: number;
    maxExecutors?: number;
    imageUrl?: string;
    tags?: string[];
}
export declare class SearchMissionDto {
    category?: string;
    budgetMin?: number;
    budgetMax?: number;
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
    status?: MissionStatusFilter;
    skip?: number;
    take?: number;
}
export declare class AssignMissionDto {
}
export declare class SubmitEvidenceDto {
    submissionUrl: string;
    description?: string;
}
export declare class UpdateMissionStatusDto {
    status: MissionStatusFilter;
    reason?: string;
}
