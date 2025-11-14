import { PrismaService } from '@database/prisma.service';
import { CreateMissionDto, UpdateMissionDto, SearchMissionDto, SubmitEvidenceDto } from './dto/index';
export declare class MissionsService {
    private prisma;
    private logger;
    constructor(prisma: PrismaService);
    /**
     * Create a new mission (DRAFT status)
     */
    createMission(userId: string, dto: CreateMissionDto): Promise<{
        createdBy: {
            id: string;
            name: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        latitude: number;
        longitude: number;
        title: string;
        description: string;
        category: string;
        budget: number;
        duration: number;
        radius: number;
        maxExecutors: number;
        imageUrl: string | null;
        tags: string[];
        requirements: string | null;
        assignedCount: number;
        completedCount: number;
        evidenceUrl: string | null;
        expiresAt: Date | null;
        createdById: string;
    }>;
    /**
     * Get all missions with pagination
     */
    getMissions(skip?: number, take?: number): Promise<{
        missions: ({
            createdBy: {
                id: string;
                name: string;
                avatarUrl: string | null;
            };
            assignments: {
                executorId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MissionStatus;
            latitude: number;
            longitude: number;
            title: string;
            description: string;
            category: string;
            budget: number;
            duration: number;
            radius: number;
            maxExecutors: number;
            imageUrl: string | null;
            tags: string[];
            requirements: string | null;
            assignedCount: number;
            completedCount: number;
            evidenceUrl: string | null;
            expiresAt: Date | null;
            createdById: string;
        })[];
        total: number;
        skip: number;
        take: number;
    }>;
    /**
     * Search missions with filters and geolocation
     * Optimized with PostGIS ST_DWithin for fast proximity queries
     */
    searchMissions(dto: SearchMissionDto): Promise<{
        missions: ({
            createdBy: {
                id: string;
                name: string;
                avatarUrl: string | null;
            };
            assignments: {
                executorId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MissionStatus;
            latitude: number;
            longitude: number;
            title: string;
            description: string;
            category: string;
            budget: number;
            duration: number;
            radius: number;
            maxExecutors: number;
            imageUrl: string | null;
            tags: string[];
            requirements: string | null;
            assignedCount: number;
            completedCount: number;
            evidenceUrl: string | null;
            expiresAt: Date | null;
            createdById: string;
        })[];
        total: number;
        skip: number;
        take: number;
    }>;
    /**
     * Fallback search using Haversine (when PostGIS unavailable)
     */
    private searchMissionsWithHaversine;
    /**
     * Get mission by ID
     */
    getMissionById(missionId: string): Promise<{
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            missionId: string;
            payerId: string;
            receiverId: string | null;
            amount: number;
            paymentMethod: string;
            pixQrCode: string | null;
            pixCopyPaste: string | null;
            pixTransactionId: string | null;
            pspReference: string | null;
            metadata: string | null;
        }[];
        createdBy: {
            id: string;
            name: string;
            avatarUrl: string | null;
            reputation: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                totalRatings: number;
                averageRating: number;
                completedMissions: number;
                cancelledMissions: number;
                disputedMissions: number;
                responseTimeAvg: number;
                trustScore: number;
                isVerified: boolean;
                isSuperuser: boolean;
                userId: string;
            } | null;
        };
        assignments: ({
            executor: {
                id: string;
                name: string;
                avatarUrl: string | null;
                reputation: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    totalRatings: number;
                    averageRating: number;
                    completedMissions: number;
                    cancelledMissions: number;
                    disputedMissions: number;
                    responseTimeAvg: number;
                    trustScore: number;
                    isVerified: boolean;
                    isSuperuser: boolean;
                    userId: string;
                } | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MissionStatus;
            submittedAt: Date | null;
            submissionUrl: string | null;
            missionId: string;
            executorId: string;
            startedAt: Date | null;
            completedAt: Date | null;
            rating: number | null;
            ratingComment: string | null;
        })[];
        disputes: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            description: string;
            reason: string;
            missionId: string;
            reporterId: string;
            resolution: string | null;
            resolvedBy: string | null;
            resolvedAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        latitude: number;
        longitude: number;
        title: string;
        description: string;
        category: string;
        budget: number;
        duration: number;
        radius: number;
        maxExecutors: number;
        imageUrl: string | null;
        tags: string[];
        requirements: string | null;
        assignedCount: number;
        completedCount: number;
        evidenceUrl: string | null;
        expiresAt: Date | null;
        createdById: string;
    }>;
    /**
     * Update mission (only if DRAFT)
     */
    updateMission(userId: string, missionId: string, dto: UpdateMissionDto): Promise<{
        createdBy: {
            id: string;
            name: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        latitude: number;
        longitude: number;
        title: string;
        description: string;
        category: string;
        budget: number;
        duration: number;
        radius: number;
        maxExecutors: number;
        imageUrl: string | null;
        tags: string[];
        requirements: string | null;
        assignedCount: number;
        completedCount: number;
        evidenceUrl: string | null;
        expiresAt: Date | null;
        createdById: string;
    }>;
    /**
     * Delete mission (only if DRAFT)
     */
    deleteMission(userId: string, missionId: string): Promise<{
        message: string;
    }>;
    /**
     * Publish mission (DRAFT → OPEN)
     */
    publishMission(userId: string, missionId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        latitude: number;
        longitude: number;
        title: string;
        description: string;
        category: string;
        budget: number;
        duration: number;
        radius: number;
        maxExecutors: number;
        imageUrl: string | null;
        tags: string[];
        requirements: string | null;
        assignedCount: number;
        completedCount: number;
        evidenceUrl: string | null;
        expiresAt: Date | null;
        createdById: string;
    }>;
    /**
     * Assign executor to mission
     */
    assignMission(userId: string, missionId: string): Promise<{
        executor: {
            id: string;
            name: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        submittedAt: Date | null;
        submissionUrl: string | null;
        missionId: string;
        executorId: string;
        startedAt: Date | null;
        completedAt: Date | null;
        rating: number | null;
        ratingComment: string | null;
    }>;
    /**
     * Start mission execution
     */
    executeMission(userId: string, missionId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        submittedAt: Date | null;
        submissionUrl: string | null;
        missionId: string;
        executorId: string;
        startedAt: Date | null;
        completedAt: Date | null;
        rating: number | null;
        ratingComment: string | null;
    }>;
    /**
     * Submit mission evidence
     */
    submitEvidence(userId: string, missionId: string, dto: SubmitEvidenceDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        submittedAt: Date | null;
        submissionUrl: string | null;
        missionId: string;
        executorId: string;
        startedAt: Date | null;
        completedAt: Date | null;
        rating: number | null;
        ratingComment: string | null;
    }>;
    /**
     * Approve and complete mission
     */
    completeMission(userId: string, missionId: string, rating?: number, comment?: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.MissionStatus;
        latitude: number;
        longitude: number;
        title: string;
        description: string;
        category: string;
        budget: number;
        duration: number;
        radius: number;
        maxExecutors: number;
        imageUrl: string | null;
        tags: string[];
        requirements: string | null;
        assignedCount: number;
        completedCount: number;
        evidenceUrl: string | null;
        expiresAt: Date | null;
        createdById: string;
    }>;
    /**
     * Open dispute
     */
    openDispute(userId: string, missionId: string, reason: string, description: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        description: string;
        reason: string;
        missionId: string;
        reporterId: string;
        resolution: string | null;
        resolvedBy: string | null;
        resolvedAt: Date | null;
    }>;
    /**
     * Get mission statistics
     */
    getMissionStats(): Promise<{
        total: number;
        byStatus: {
            open: number;
            inProgress: number;
            completed: number;
        };
        totalBudget: number;
    }>;
    /**
     * Calculate distance between two coordinates (Haversine formula)
     * Returns distance in meters
     */
    private calculateDistance;
}
