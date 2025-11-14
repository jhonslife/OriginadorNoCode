"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MissionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
const client_1 = require("@prisma/client");
let MissionsService = class MissionsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger('MissionsService');
    }
    /**
     * Create a new mission (DRAFT status)
     */
    async createMission(userId, dto) {
        try {
            const mission = await this.prisma.mission.create({
                data: {
                    createdById: userId,
                    title: dto.title,
                    description: dto.description,
                    category: dto.category || 'GENERAL',
                    budget: dto.budget,
                    duration: dto.duration,
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    radius: dto.radius,
                    maxExecutors: dto.maxExecutors,
                    imageUrl: dto.imageUrl,
                    tags: dto.tags || [],
                    requirements: dto.requirements,
                    status: client_1.MissionStatus.DRAFT,
                },
                include: {
                    createdBy: { select: { id: true, name: true, avatarUrl: true } },
                },
            });
            this.logger.log(`✅ Mission created: ${mission.id}`);
            return mission;
        }
        catch (error) {
            this.logger.error('Erro ao criar missão:', error.message);
            throw new common_1.BadRequestException('Falha ao criar missão');
        }
    }
    /**
     * Get all missions with pagination
     */
    async getMissions(skip = 0, take = 20) {
        try {
            const [missions, total] = await Promise.all([
                this.prisma.mission.findMany({
                    skip,
                    take,
                    where: { status: { not: client_1.MissionStatus.DRAFT } },
                    include: {
                        createdBy: { select: { id: true, name: true, avatarUrl: true } },
                        assignments: { select: { executorId: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                }),
                this.prisma.mission.count({ where: { status: { not: client_1.MissionStatus.DRAFT } } }),
            ]);
            return { missions, total, skip, take };
        }
        catch (error) {
            this.logger.error('Erro ao obter missões:', error.message);
            throw new common_1.BadRequestException('Falha ao obter missões');
        }
    }
    /**
     * Search missions with filters and geolocation
     * Optimized with PostGIS ST_DWithin for fast proximity queries
     */
    async searchMissions(dto) {
        try {
            const skip = dto.skip || 0;
            const take = dto.take || 20;
            // Build where clause for Prisma ORM
            const where = {
                status: { not: client_1.MissionStatus.DRAFT },
            };
            if (dto.category) {
                where.category = dto.category;
            }
            if (dto.budgetMin !== undefined) {
                where.budget = { ...where.budget, gte: dto.budgetMin };
            }
            if (dto.budgetMax !== undefined) {
                where.budget = { ...where.budget, lte: dto.budgetMax };
            }
            if (dto.status) {
                where.status = dto.status;
            }
            // Fetch from database first, then apply geo-filter
            const missions = await this.prisma.mission.findMany({
                where,
                include: {
                    createdBy: { select: { id: true, name: true, avatarUrl: true } },
                    assignments: { select: { executorId: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            // Apply PostGIS geo-distance filter if coordinates provided
            let filtered = missions;
            if (dto.latitude !== undefined &&
                dto.longitude !== undefined &&
                dto.radiusKm !== undefined) {
                const radiusMeters = dto.radiusKm * 1000;
                // Get IDs of missions within radius using PostGIS raw query
                const missionIds = await this.prisma
                    .$queryRaw `
          SELECT id FROM "Mission"
          WHERE ST_DWithin(
            geom,
            ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326),
            ${radiusMeters}
          )
          AND status != 'DRAFT'
          LIMIT ${take + skip}
        `;
                // Filter missions by IDs from geo query
                const geoMissionIds = new Set(missionIds.map((m) => m.id));
                filtered = missions.filter((m) => geoMissionIds.has(m.id));
            }
            // Apply pagination to filtered results
            const paginatedMissions = filtered.slice(skip, skip + take);
            return {
                missions: paginatedMissions,
                total: filtered.length,
                skip,
                take,
            };
        }
        catch (error) {
            this.logger.error('Erro ao buscar missões:', error.message);
            // Fallback to in-memory filtering if PostGIS fails
            return this.searchMissionsWithHaversine(dto);
        }
    }
    /**
     * Fallback search using Haversine (when PostGIS unavailable)
     */
    async searchMissionsWithHaversine(dto) {
        const skip = dto.skip || 0;
        const take = dto.take || 20;
        const where = { status: { not: client_1.MissionStatus.DRAFT } };
        if (dto.category) {
            where.category = dto.category;
        }
        if (dto.budgetMin !== undefined) {
            where.budget = { ...where.budget, gte: dto.budgetMin };
        }
        if (dto.budgetMax !== undefined) {
            where.budget = { ...where.budget, lte: dto.budgetMax };
        }
        if (dto.status) {
            where.status = dto.status;
        }
        const [missions, total] = await Promise.all([
            this.prisma.mission.findMany({
                where,
                include: {
                    createdBy: { select: { id: true, name: true, avatarUrl: true } },
                    assignments: { select: { executorId: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.mission.count({ where }),
        ]);
        let filtered = missions;
        if (dto.latitude !== undefined &&
            dto.longitude !== undefined &&
            dto.radiusKm !== undefined) {
            const radiusMeters = dto.radiusKm * 1000;
            filtered = missions.filter((m) => {
                const distance = this.calculateDistance(dto.latitude, dto.longitude, m.latitude, m.longitude);
                return distance <= radiusMeters;
            });
        }
        return { missions: filtered, total, skip, take };
    }
    /**
     * Get mission by ID
     */
    async getMissionById(missionId) {
        try {
            const mission = await this.prisma.mission.findUnique({
                where: { id: missionId },
                include: {
                    createdBy: { select: { id: true, name: true, avatarUrl: true, reputation: true } },
                    assignments: {
                        include: {
                            executor: { select: { id: true, name: true, avatarUrl: true, reputation: true } },
                        },
                    },
                    disputes: true,
                    payments: true,
                },
            });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            return mission;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException)
                throw error;
            this.logger.error('Erro ao obter detalhes da missão:', error.message);
            throw new common_1.BadRequestException('Falha ao obter missão');
        }
    }
    /**
     * Update mission (only if DRAFT)
     */
    async updateMission(userId, missionId, dto) {
        try {
            const mission = await this.prisma.mission.findUnique({ where: { id: missionId } });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            // Only creator can edit DRAFT missions
            if (mission.createdById !== userId) {
                throw new common_1.BadRequestException('Apenas o criador pode editar essa missão');
            }
            if (mission.status !== client_1.MissionStatus.DRAFT) {
                throw new common_1.BadRequestException('Apenas missões em DRAFT podem ser editadas');
            }
            const updated = await this.prisma.mission.update({
                where: { id: missionId },
                data: {
                    title: dto.title || mission.title,
                    description: dto.description || mission.description,
                    category: dto.category || mission.category,
                    budget: dto.budget || mission.budget,
                    duration: dto.duration || mission.duration,
                    radius: dto.radius || mission.radius,
                    maxExecutors: dto.maxExecutors || mission.maxExecutors,
                    imageUrl: dto.imageUrl || mission.imageUrl,
                    tags: dto.tags || mission.tags,
                },
                include: {
                    createdBy: { select: { id: true, name: true, avatarUrl: true } },
                },
            });
            this.logger.log(`✅ Mission updated: ${missionId}`);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao atualizar missão:', error.message);
            throw new common_1.BadRequestException('Falha ao atualizar missão');
        }
    }
    /**
     * Delete mission (only if DRAFT)
     */
    async deleteMission(userId, missionId) {
        try {
            const mission = await this.prisma.mission.findUnique({ where: { id: missionId } });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            if (mission.createdById !== userId) {
                throw new common_1.BadRequestException('Apenas o criador pode deletar essa missão');
            }
            if (mission.status !== client_1.MissionStatus.DRAFT) {
                throw new common_1.BadRequestException('Apenas missões em DRAFT podem ser deletadas');
            }
            await this.prisma.mission.delete({ where: { id: missionId } });
            this.logger.log(`✅ Mission deleted: ${missionId}`);
            return { message: 'Missão deletada com sucesso' };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao deletar missão:', error.message);
            throw new common_1.BadRequestException('Falha ao deletar missão');
        }
    }
    /**
     * Publish mission (DRAFT → OPEN)
     */
    async publishMission(userId, missionId) {
        try {
            const mission = await this.prisma.mission.findUnique({ where: { id: missionId } });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            if (mission.createdById !== userId) {
                throw new common_1.BadRequestException('Apenas o criador pode publicar essa missão');
            }
            if (mission.status !== client_1.MissionStatus.DRAFT) {
                throw new common_1.BadRequestException('Apenas missões em DRAFT podem ser publicadas');
            }
            const updated = await this.prisma.mission.update({
                where: { id: missionId },
                data: { status: client_1.MissionStatus.OPEN },
            });
            this.logger.log(`✅ Mission published: ${missionId}`);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao publicar missão:', error.message);
            throw new common_1.BadRequestException('Falha ao publicar missão');
        }
    }
    /**
     * Assign executor to mission
     */
    async assignMission(userId, missionId) {
        try {
            const mission = await this.prisma.mission.findUnique({
                where: { id: missionId },
                include: { assignments: true },
            });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            if (mission.status !== client_1.MissionStatus.OPEN) {
                throw new common_1.BadRequestException('Missão deve estar OPEN para atribuição');
            }
            if (mission.assignments.length >= mission.maxExecutors) {
                throw new common_1.BadRequestException('Limite de executores atingido');
            }
            // Check if already assigned
            const existing = mission.assignments.find((a) => a.executorId === userId);
            if (existing) {
                throw new common_1.BadRequestException('Você já está atribuído a essa missão');
            }
            // Create assignment
            const assignment = await this.prisma.missionAssignment.create({
                data: {
                    missionId,
                    executorId: userId,
                    status: client_1.MissionStatus.ASSIGNED,
                },
                include: {
                    executor: { select: { id: true, name: true, avatarUrl: true } },
                },
            });
            // Update mission status if first assignment
            if (mission.assignments.length === 0) {
                await this.prisma.mission.update({
                    where: { id: missionId },
                    data: { status: client_1.MissionStatus.ASSIGNED },
                });
            }
            this.logger.log(`✅ Assignment created: ${userId} → ${missionId}`);
            return assignment;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao atribuir missão:', error.message);
            throw new common_1.BadRequestException('Falha ao atribuir missão');
        }
    }
    /**
     * Start mission execution
     */
    async executeMission(userId, missionId) {
        try {
            const assignment = await this.prisma.missionAssignment.findFirst({
                where: { missionId, executorId: userId },
            });
            if (!assignment) {
                throw new common_1.NotFoundException('Você não está atribuído a essa missão');
            }
            if (assignment.status !== client_1.MissionStatus.ASSIGNED) {
                throw new common_1.BadRequestException('Missão deve estar ASSIGNED para iniciar');
            }
            const updated = await this.prisma.missionAssignment.update({
                where: { id: assignment.id },
                data: {
                    status: client_1.MissionStatus.IN_PROGRESS,
                    startedAt: new Date(),
                },
            });
            // Update mission status
            await this.prisma.mission.update({
                where: { id: missionId },
                data: { status: client_1.MissionStatus.IN_PROGRESS },
            });
            this.logger.log(`✅ Mission execution started: ${missionId}`);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao iniciar execução:', error.message);
            throw new common_1.BadRequestException('Falha ao iniciar execução');
        }
    }
    /**
     * Submit mission evidence
     */
    async submitEvidence(userId, missionId, dto) {
        try {
            const assignment = await this.prisma.missionAssignment.findFirst({
                where: { missionId, executorId: userId },
            });
            if (!assignment) {
                throw new common_1.NotFoundException('Você não está atribuído a essa missão');
            }
            if (assignment.status !== client_1.MissionStatus.IN_PROGRESS) {
                throw new common_1.BadRequestException('Missão deve estar IN_PROGRESS para submeter evidência');
            }
            const updated = await this.prisma.missionAssignment.update({
                where: { id: assignment.id },
                data: {
                    status: client_1.MissionStatus.SUBMITTED,
                    submittedAt: new Date(),
                    submissionUrl: dto.submissionUrl,
                },
            });
            // Update mission status
            await this.prisma.mission.update({
                where: { id: missionId },
                data: {
                    status: client_1.MissionStatus.SUBMITTED,
                    evidenceUrl: dto.submissionUrl,
                },
            });
            this.logger.log(`✅ Evidence submitted: ${missionId}`);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao submeter evidência:', error.message);
            throw new common_1.BadRequestException('Falha ao submeter evidência');
        }
    }
    /**
     * Approve and complete mission
     */
    async completeMission(userId, missionId, rating, comment) {
        try {
            const mission = await this.prisma.mission.findUnique({
                where: { id: missionId },
                include: { assignments: true },
            });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            // Only creator can approve completion
            if (mission.createdById !== userId) {
                throw new common_1.BadRequestException('Apenas o criador pode completar essa missão');
            }
            if (mission.status !== client_1.MissionStatus.SUBMITTED) {
                throw new common_1.BadRequestException('Missão deve estar SUBMITTED para completar');
            }
            // Update mission to COMPLETED
            const updated = await this.prisma.mission.update({
                where: { id: missionId },
                data: {
                    status: client_1.MissionStatus.COMPLETED,
                    completedCount: mission.completedCount + 1,
                },
            });
            // Update assignment with rating
            if (mission.assignments.length > 0) {
                await this.prisma.missionAssignment.update({
                    where: { id: mission.assignments[0].id },
                    data: {
                        status: client_1.MissionStatus.COMPLETED,
                        completedAt: new Date(),
                        rating,
                        ratingComment: comment,
                    },
                });
            }
            this.logger.log(`✅ Mission completed: ${missionId}`);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            this.logger.error('Erro ao completar missão:', error.message);
            throw new common_1.BadRequestException('Falha ao completar missão');
        }
    }
    /**
     * Open dispute
     */
    async openDispute(userId, missionId, reason, description) {
        try {
            const mission = await this.prisma.mission.findUnique({ where: { id: missionId } });
            if (!mission) {
                throw new common_1.NotFoundException('Missão não encontrada');
            }
            const dispute = await this.prisma.dispute.create({
                data: {
                    missionId,
                    reporterId: userId,
                    reason,
                    description,
                    status: 'OPEN',
                },
            });
            // Update mission to DISPUTED
            await this.prisma.mission.update({
                where: { id: missionId },
                data: { status: client_1.MissionStatus.DISPUTED },
            });
            this.logger.log(`✅ Dispute opened: ${dispute.id}`);
            return dispute;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            this.logger.error('Erro ao abrir disputa:', error.message);
            throw new common_1.BadRequestException('Falha ao abrir disputa');
        }
    }
    /**
     * Get mission statistics
     */
    async getMissionStats() {
        try {
            const [total, open, inProgress, completed] = await Promise.all([
                this.prisma.mission.count(),
                this.prisma.mission.count({ where: { status: client_1.MissionStatus.OPEN } }),
                this.prisma.mission.count({ where: { status: client_1.MissionStatus.IN_PROGRESS } }),
                this.prisma.mission.count({ where: { status: client_1.MissionStatus.COMPLETED } }),
            ]);
            const totalBudget = await this.prisma.mission.aggregate({
                _sum: { budget: true },
            });
            return {
                total,
                byStatus: { open, inProgress, completed },
                totalBudget: totalBudget._sum.budget || 0,
            };
        }
        catch (error) {
            this.logger.error('Erro ao obter estatísticas:', error.message);
            throw new common_1.BadRequestException('Falha ao obter estatísticas');
        }
    }
    // ============================================================
    // PRIVATE HELPERS
    // ============================================================
    /**
     * Calculate distance between two coordinates (Haversine formula)
     * Returns distance in meters
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371000; // Earth radius in meters
        const φ1 = (lat1 * Math.PI) / 180;
        const φ2 = (lat2 * Math.PI) / 180;
        const Δφ = ((lat2 - lat1) * Math.PI) / 180;
        const Δλ = ((lon2 - lon1) * Math.PI) / 180;
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
};
exports.MissionsService = MissionsService;
exports.MissionsService = MissionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MissionsService);
