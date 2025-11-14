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
exports.UpdateMissionStatusDto = exports.SubmitEvidenceDto = exports.AssignMissionDto = exports.SearchMissionDto = exports.UpdateMissionDto = exports.MissionStatusFilter = exports.CreateMissionDto = void 0;
const class_validator_1 = require("class-validator");
// Re-export CreateMissionDto from its own file
var create_mission_dto_1 = require("./create-mission.dto");
Object.defineProperty(exports, "CreateMissionDto", { enumerable: true, get: function () { return create_mission_dto_1.CreateMissionDto; } });
var MissionStatusFilter;
(function (MissionStatusFilter) {
    MissionStatusFilter["DRAFT"] = "DRAFT";
    MissionStatusFilter["OPEN"] = "OPEN";
    MissionStatusFilter["ASSIGNED"] = "ASSIGNED";
    MissionStatusFilter["IN_PROGRESS"] = "IN_PROGRESS";
    MissionStatusFilter["SUBMITTED"] = "SUBMITTED";
    MissionStatusFilter["COMPLETED"] = "COMPLETED";
    MissionStatusFilter["CANCELLED"] = "CANCELLED";
    MissionStatusFilter["DISPUTED"] = "DISPUTED";
})(MissionStatusFilter || (exports.MissionStatusFilter = MissionStatusFilter = {}));
class UpdateMissionDto {
}
exports.UpdateMissionDto = UpdateMissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateMissionDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateMissionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateMissionDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateMissionDto.prototype, "budget", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(5),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateMissionDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateMissionDto.prototype, "radius", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], UpdateMissionDto.prototype, "maxExecutors", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateMissionDto.prototype, "imageUrl", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], UpdateMissionDto.prototype, "tags", void 0);
class SearchMissionDto {
}
exports.SearchMissionDto = SearchMissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SearchMissionDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "budgetMin", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "budgetMax", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(-90),
    (0, class_validator_1.Max)(90),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "latitude", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(-180),
    (0, class_validator_1.Max)(180),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "longitude", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(100),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "radiusKm", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(MissionStatusFilter),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SearchMissionDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "skip", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], SearchMissionDto.prototype, "take", void 0);
class AssignMissionDto {
}
exports.AssignMissionDto = AssignMissionDto;
class SubmitEvidenceDto {
}
exports.SubmitEvidenceDto = SubmitEvidenceDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitEvidenceDto.prototype, "submissionUrl", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SubmitEvidenceDto.prototype, "description", void 0);
class UpdateMissionStatusDto {
}
exports.UpdateMissionStatusDto = UpdateMissionStatusDto;
__decorate([
    (0, class_validator_1.IsEnum)(MissionStatusFilter),
    __metadata("design:type", String)
], UpdateMissionStatusDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateMissionStatusDto.prototype, "reason", void 0);
