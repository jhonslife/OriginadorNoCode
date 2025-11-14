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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MissionsController = void 0;
const common_1 = require("@nestjs/common");
const missions_service_1 = require("./missions.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const index_1 = require("./dto/index");
let MissionsController = class MissionsController {
    constructor(missionsService) {
        this.missionsService = missionsService;
    }
    // ============================================================
    // CRUD ENDPOINTS
    // ============================================================
    /**
     * POST /missions
     * Create a new mission (DRAFT status)
     */
    async createMission(userId, dto) {
        return this.missionsService.createMission(userId, dto);
    }
    /**
     * GET /missions
     * Get all missions with pagination
     */
    async getMissions(skip, take) {
        return this.missionsService.getMissions(parseInt(skip || '0'), parseInt(take || '20'));
    }
    /**
     * GET /missions/search
     * Search missions with filters (category, budget, geolocation, status)
     */
    async searchMissions(dto) {
        return this.missionsService.searchMissions(dto);
    }
    /**
     * GET /missions/stats
     * Get mission statistics
     */
    async getMissionStats() {
        return this.missionsService.getMissionStats();
    }
    /**
     * GET /missions/:id
     * Get mission details
     */
    async getMissionById(missionId) {
        return this.missionsService.getMissionById(missionId);
    }
    /**
     * PATCH /missions/:id
     * Update mission (only if DRAFT)
     */
    async updateMission(userId, missionId, dto) {
        return this.missionsService.updateMission(userId, missionId, dto);
    }
    /**
     * DELETE /missions/:id
     * Delete mission (only if DRAFT)
     */
    async deleteMission(userId, missionId) {
        return this.missionsService.deleteMission(userId, missionId);
    }
    // ============================================================
    // WORKFLOW ENDPOINTS
    // ============================================================
    /**
     * POST /missions/:id/publish
     * Publish mission (DRAFT → OPEN)
     */
    async publishMission(userId, missionId) {
        return this.missionsService.publishMission(userId, missionId);
    }
    /**
     * POST /missions/:id/assign
     * Assign executor to mission
     */
    async assignMission(userId, missionId) {
        return this.missionsService.assignMission(userId, missionId);
    }
    /**
     * POST /missions/:id/execute
     * Start mission execution
     */
    async executeMission(userId, missionId) {
        return this.missionsService.executeMission(userId, missionId);
    }
    /**
     * POST /missions/:id/submit-evidence
     * Submit mission evidence
     */
    async submitEvidence(userId, missionId, dto) {
        return this.missionsService.submitEvidence(userId, missionId, dto);
    }
    /**
     * POST /missions/:id/complete
     * Approve and complete mission
     */
    async completeMission(userId, missionId, rating, comment) {
        return this.missionsService.completeMission(userId, missionId, rating ? parseInt(rating) : undefined, comment);
    }
    /**
     * POST /missions/:id/dispute
     * Open dispute for mission
     */
    async openDispute(userId, missionId, reason, description) {
        return this.missionsService.openDispute(userId, missionId, reason, description);
    }
};
exports.MissionsController = MissionsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, index_1.CreateMissionDto]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "createMission", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('skip')),
    __param(1, (0, common_1.Query)('take')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "getMissions", null);
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [index_1.SearchMissionDto]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "searchMissions", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "getMissionStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "getMissionById", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, index_1.UpdateMissionDto]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "updateMission", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "deleteMission", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "publishMission", null);
__decorate([
    (0, common_1.Post)(':id/assign'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "assignMission", null);
__decorate([
    (0, common_1.Post)(':id/execute'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "executeMission", null);
__decorate([
    (0, common_1.Post)(':id/submit-evidence'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, index_1.SubmitEvidenceDto]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "submitEvidence", null);
__decorate([
    (0, common_1.Post)(':id/complete'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('rating')),
    __param(3, (0, common_1.Query)('comment')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "completeMission", null);
__decorate([
    (0, common_1.Post)(':id/dispute'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('reason')),
    __param(3, (0, common_1.Query)('description')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], MissionsController.prototype, "openDispute", null);
exports.MissionsController = MissionsController = __decorate([
    (0, common_1.Controller)('missions'),
    __metadata("design:paramtypes", [missions_service_1.MissionsService])
], MissionsController);
