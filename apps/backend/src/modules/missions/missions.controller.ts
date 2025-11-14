import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MissionsService } from './missions.service';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { CreateMissionDto, UpdateMissionDto, SearchMissionDto, SubmitEvidenceDto } from './dto/index';

@Controller('missions')
export class MissionsController {
  constructor(private missionsService: MissionsService) {}

  // ============================================================
  // CRUD ENDPOINTS
  // ============================================================

  /**
   * POST /missions
   * Create a new mission (DRAFT status)
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createMission(@CurrentUser() userId: string, @Body() dto: CreateMissionDto) {
    return this.missionsService.createMission(userId, dto);
  }

  /**
   * GET /missions
   * Get all missions with pagination
   */
  @Get()
  async getMissions(@Query('skip') skip?: string, @Query('take') take?: string) {
    return this.missionsService.getMissions(parseInt(skip || '0'), parseInt(take || '20'));
  }

  /**
   * GET /missions/search
   * Search missions with filters (category, budget, geolocation, status)
   */
  @Get('search')
  async searchMissions(@Query() dto: SearchMissionDto) {
    return this.missionsService.searchMissions(dto);
  }

  /**
   * GET /missions/stats
   * Get mission statistics
   */
  @Get('stats')
  async getMissionStats() {
    return this.missionsService.getMissionStats();
  }

  /**
   * GET /missions/:id
   * Get mission details
   */
  @Get(':id')
  async getMissionById(@Param('id') missionId: string) {
    return this.missionsService.getMissionById(missionId);
  }

  /**
   * PATCH /missions/:id
   * Update mission (only if DRAFT)
   */
  @Patch(':id')
  async updateMission(
    @CurrentUser() userId: string,
    @Param('id') missionId: string,
    @Body() dto: UpdateMissionDto,
  ) {
    return this.missionsService.updateMission(userId, missionId, dto);
  }

  /**
   * DELETE /missions/:id
   * Delete mission (only if DRAFT)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMission(@CurrentUser() userId: string, @Param('id') missionId: string) {
    return this.missionsService.deleteMission(userId, missionId);
  }

  // ============================================================
  // WORKFLOW ENDPOINTS
  // ============================================================

  /**
   * POST /missions/:id/publish
   * Publish mission (DRAFT → OPEN)
   */
  @Post(':id/publish')
  async publishMission(@CurrentUser() userId: string, @Param('id') missionId: string) {
    return this.missionsService.publishMission(userId, missionId);
  }

  /**
   * POST /missions/:id/assign
   * Assign executor to mission
   */
  @Post(':id/assign')
  async assignMission(@CurrentUser() userId: string, @Param('id') missionId: string) {
    return this.missionsService.assignMission(userId, missionId);
  }

  /**
   * POST /missions/:id/execute
   * Start mission execution
   */
  @Post(':id/execute')
  async executeMission(@CurrentUser() userId: string, @Param('id') missionId: string) {
    return this.missionsService.executeMission(userId, missionId);
  }

  /**
   * POST /missions/:id/submit-evidence
   * Submit mission evidence
   */
  @Post(':id/submit-evidence')
  async submitEvidence(
    @CurrentUser() userId: string,
    @Param('id') missionId: string,
    @Body() dto: SubmitEvidenceDto,
  ) {
    return this.missionsService.submitEvidence(userId, missionId, dto);
  }

  /**
   * POST /missions/:id/complete
   * Approve and complete mission
   */
  @Post(':id/complete')
  async completeMission(
    @CurrentUser() userId: string,
    @Param('id') missionId: string,
    @Query('rating') rating?: string,
    @Query('comment') comment?: string,
  ) {
    return this.missionsService.completeMission(
      userId,
      missionId,
      rating ? parseInt(rating) : undefined,
      comment,
    );
  }

  /**
   * POST /missions/:id/dispute
   * Open dispute for mission
   */
  @Post(':id/dispute')
  async openDispute(
    @CurrentUser() userId: string,
    @Param('id') missionId: string,
    @Query('reason') reason: string,
    @Query('description') description: string,
  ) {
    return this.missionsService.openDispute(userId, missionId, reason, description);
  }
}
