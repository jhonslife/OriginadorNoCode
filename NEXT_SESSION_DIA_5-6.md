# 🚀 Sprint 1 Dia 5-6: Missions CRUD - Quick Reference

**Next Session Date:** 15-16/11/2025  
**Duration:** ~2 days  
**Endpoints to Implement:** 13 (Mission CRUD + Search)  
**Total Sprint 1 Progress After:** 20/67 endpoints (30%)

---

## 🎯 What You'll Build

### Mission CRUD Operations
1. **POST /api/v1/missions** - Create new mission
2. **GET /api/v1/missions** - List all missions
3. **GET /api/v1/missions/search** - Search with geolocation filters
4. **GET /api/v1/missions/:id** - Get mission details
5. **PATCH /api/v1/missions/:id** - Edit mission
6. **DELETE /api/v1/missions/:id** - Delete mission

### Mission Assignment & Execution
7. **POST /api/v1/missions/:id/assign** - Assign executor
8. **POST /api/v1/missions/:id/execute** - Start execution
9. **POST /api/v1/missions/:id/submit-evidence** - Submit proof/evidence
10. **PATCH /api/v1/missions/:id/status** - Change mission status
11. **POST /api/v1/missions/:id/complete** - Mark mission as complete

### Mission Management
12. **POST /api/v1/missions/:id/dispute** - Open dispute
13. **GET /api/v1/missions/stats** - Statistics/analytics

---

## 📖 Key Documents to Read

1. **Mission Domain API Spec**
   - Path: `docs/03-especificacoes-api/01-mission-domain.md`
   - Key sections: All endpoints with request/response schemas

2. **Mission Data Model**
   - Field: MissionStatus enum (DRAFT, OPEN, ASSIGNED, IN_PROGRESS, SUBMITTED, COMPLETED, CANCELLED, DISPUTED)
   - Relations: User (createdBy), MissionAssignment[], Payment[], Dispute[]

3. **Geolocation Support**
   - Use: latitude, longitude, radius fields
   - PostGIS ready in Prisma schema
   - TODO for Dia 7: PostGIS proximity queries

---

## 💡 Implementation Pattern (Follow KYC as Template)

### Step 1: Create DTOs
```typescript
// apps/backend/src/modules/missions/dto/create-mission.dto.ts
// apps/backend/src/modules/missions/dto/update-mission.dto.ts
// apps/backend/src/modules/missions/dto/search-mission.dto.ts
// apps/backend/src/modules/missions/dto/assign-mission.dto.ts
// apps/backend/src/modules/missions/dto/submit-evidence.dto.ts
```

### Step 2: Implement Service
```typescript
// apps/backend/src/modules/missions/missions.service.ts
- createMission()
- getMissions()
- searchMissions()
- getMissionById()
- updateMission()
- deleteMission()
- assignMission()
- executeMission()
- submitEvidence()
- updateStatus()
- completeMission()
- openDispute()
- getStats()
```

### Step 3: Create Controller
```typescript
// apps/backend/src/modules/missions/missions.controller.ts
- 13 endpoints mapped
- Request validation with DTOs
- Protected routes (JWT required)
```

### Step 4: Register in Module
```typescript
// apps/backend/src/modules/missions/missions.module.ts
- MissionsService
- MissionsController
- PrismaModule imported
```

---

## 📊 Database Schema Already Ready

### Mission Model (in prisma/schema.prisma)
```typescript
model Mission {
  id              String          @id @default(cuid())
  createdById     String          // who created it
  title           String
  description     String
  category        String
  status          MissionStatus   @default(DRAFT)  // Enum ready
  budget          Float
  duration        Int             // in minutes
  latitude        Float           // geo support
  longitude       Float
  radius          Float           // in meters
  maxExecutors    Int
  assignedCount   Int
  completedCount  Int
  imageUrl        String?
  evidenceUrl     String?
  
  // Relations (pre-configured)
  createdBy       User
  assignments     MissionAssignment[]
  payments        Payment[]
  disputes        Dispute[]
}

model MissionAssignment {
  id              String          @id @default(cuid())
  missionId       String
  executorId      String
  status          MissionStatus
  startedAt       DateTime?
  completedAt     DateTime?
  submittedAt     DateTime?
  submissionUrl   String?
  rating          Float?
  ratingComment   String?
  
  mission         Mission
  executor        User
}
```

### MissionStatus Enum (Ready to Use)
```typescript
enum MissionStatus {
  DRAFT              // Created by requester, not published
  OPEN               // Published, accepting executors
  ASSIGNED           // Executor assigned
  IN_PROGRESS        // Executor started
  SUBMITTED          // Executor submitted evidence
  COMPLETED          // Completed and approved
  CANCELLED          // Cancelled by requester
  DISPUTED           // Under dispute
}
```

---

## ✅ Checklist for Success

### Before Starting
- [ ] Reviewed `01-mission-domain.md`
- [ ] Understood MissionStatus state machine
- [ ] Read through the 13 endpoint specifications
- [ ] Checked database schema in Prisma

### DTOs (Create All 5)
- [ ] CreateMissionDto (title, budget, duration, lat, long, radius, maxExecutors)
- [ ] UpdateMissionDto (partial fields)
- [ ] SearchMissionDto (filters: category, budget range, geo filters)
- [ ] AssignMissionDto (executorId)
- [ ] SubmitEvidenceDto (submissionUrl, description)

### Service Methods (Create All 13)
- [ ] createMission
- [ ] getMissions (with pagination)
- [ ] searchMissions (with filters)
- [ ] getMissionById
- [ ] updateMission
- [ ] deleteMission
- [ ] assignMission
- [ ] executeMission
- [ ] submitEvidence
- [ ] updateStatus
- [ ] completeMission
- [ ] openDispute
- [ ] getStats

### Controller Routes (Create All 13)
- [ ] POST /missions
- [ ] GET /missions
- [ ] GET /missions/search
- [ ] GET /missions/:id
- [ ] PATCH /missions/:id
- [ ] DELETE /missions/:id
- [ ] POST /missions/:id/assign
- [ ] POST /missions/:id/execute
- [ ] POST /missions/:id/submit-evidence
- [ ] PATCH /missions/:id/status
- [ ] POST /missions/:id/complete
- [ ] POST /missions/:id/dispute
- [ ] GET /missions/stats

### Testing
- [ ] cURL tests for all 13 endpoints
- [ ] Test state transitions (DRAFT → OPEN → ASSIGNED → IN_PROGRESS → SUBMITTED → COMPLETED)
- [ ] Test auth protection
- [ ] Test validation (required fields, geo coordinates, budget > 0)

### Documentation
- [ ] Create SPRINT_1_DIA_5-6_COMPLETE.md
- [ ] Update PROGRESS_DASHBOARD.md
- [ ] Git commits with clear messages

---

## 🔗 Connection Points to Previous Work

### From Auth/KYC
- Use same **JWT Guard** for protection
- Use same **@Public decorator** for public routes (if any)
- Use same **error handling patterns**
- Use same **DTO validation approach**

### From Database
- User model: `createdById` field already exists
- Mission model: All fields pre-defined
- MissionAssignment model: All fields ready
- Enums: MissionStatus already defined

---

## 🚨 Common Pitfalls to Avoid

1. **State Transitions**: Not all status transitions are valid
   - Can't go from COMPLETED back to IN_PROGRESS
   - Can't assign if already COMPLETED
   - Implement validation logic

2. **Authorization**: Only creator can delete/edit DRAFT missions
   - Check `createdById` matches JWT user
   - Only requester can create missions

3. **Geo Queries**: Save for Dia 7 PostGIS optimization
   - For now: Basic radius filtering in-memory is OK
   - TODO: PostGIS `ST_Distance` for production

4. **Pagination**: Add for GET /missions list
   - Use skip/take pattern from Prisma
   - Return total count for UI pagination

---

## 🎯 Success Criteria

- [ ] All 13 endpoints compile without errors
- [ ] All endpoints have correct HTTP methods
- [ ] All endpoints have proper validation
- [ ] All endpoints are protected by JWT (except search if needed public)
- [ ] State machine logic implemented and tested
- [ ] Backend compiles: `npm run start:dev`
- [ ] Routes show in terminal: `Mapped {/api/v1/missions/...`
- [ ] Ready for integration testing

---

## 📅 Timeline

### Dia 5-6 Plan (16 hours)
- **Hour 1-2**: Read docs + understand requirements
- **Hour 3-5**: Create 5 DTOs
- **Hour 6-12**: Implement MissionsService (13 methods, ~400 lines)
- **Hour 13-14**: Create MissionsController (50 lines)
- **Hour 15**: Testing + fixes + documentation

---

## 🎉 After Dia 5-6

You'll have completed:
- ✅ Auth (3 endpoints)
- ✅ KYC (2 endpoints)
- ✅ Profile (2 endpoints)
- ✅ Missions CRUD (13 endpoints) ← NEW
- = **20/67 endpoints (30% complete)**

Then Dia 7: Geo Search optimization (remaining Sprint 1 endpoints)

---

## 🚀 You've Got This!

The hardest part is done:
- Architecture ✅
- Patterns established ✅
- Database ready ✅
- Security in place ✅

Now it's just about repeating the pattern with 13 more endpoints. You'll be done with Sprint 1 by next weekend!

Let's go! 🔥
