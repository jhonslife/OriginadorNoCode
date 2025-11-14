import { MissionsService } from './missions.service';
import { CreateMissionDto, UpdateMissionDto, SearchMissionDto, SubmitEvidenceDto } from './dto/index';
export declare class MissionsController {
    private missionsService;
    constructor(missionsService: MissionsService);
    /**
     * POST /missions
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
     * GET /missions
     * Get all missions with pagination
     */
    getMissions(skip?: string, take?: string): Promise<{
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
     * GET /missions/search
     * Search missions with filters (category, budget, geolocation, status)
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
     * GET /missions/stats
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
     * GET /missions/:id
     * Get mission details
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
     * PATCH /missions/:id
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
     * DELETE /missions/:id
     * Delete mission (only if DRAFT)
     */
    deleteMission(userId: string, missionId: string): Promise<{
        message: string;
    }>;
    /**
     * POST /missions/:id/publish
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
     * POST /missions/:id/assign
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
     * POST /missions/:id/execute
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
     * POST /missions/:id/submit-evidence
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
     * POST /missions/:id/complete
     * Approve and complete mission
     */
    completeMission(userId: string, missionId: string, rating?: string, comment?: string): Promise<{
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
     * POST /missions/:id/dispute
     * Open dispute for mission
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
}
