# BHC-PPM Sprint Board — Complete Data Extract

**Project:** Patient Platform Modernization (Jira key: BHC-PPM)
**Artifact title:** BHC-PPM Sprint Board
**Source:** https://claude.ai/artifact/K4XLySgRotvGfupfoXhMDh
**Data "today" in the artifact:** Thursday, 29 October 2026
**Artifact tabs (6):** 1. Board, 2. Dependencies, 3. Critical path, 4. Resources, 5. Risk dashboard, 6. Sprint plan

**Important notice from the artifact:** Built from the project brief only. Statuses, estimates, availability and the items marked "Proposed" are planning assumptions, listed under Sprint plan. Nothing on this board changes Jira: every reassignment and scope move is waiting for approval. The "Complete sprint" button is disabled ("Sprint changes need your explicit approval").

---

## 0. Reference Data

### 0.1 Team members

| Code | Name | Role | Assumed allocation |
|---|---|---|---|
| DL | Daniel Lee | API Developer | 50% |
| AM | Alex Morgan | Technical Lead | 70% (the rest is technical leadership) |
| JC | Jeremy Carter | Technical Consultant | 80% |
| PS | Priya Shah | UX Designer | 80% |
| EW | Emily Wilson | QA Engineer | 100% |
| SM | Sarah Mitchell | Product Owner | n/a (decisions, not build days) |

### 0.2 Board columns (status workflow)

| Column | Description |
|---|---|
| Backlog | Future items not yet ready |
| Ready | Meets Definition of Ready, no open dependencies |
| In progress | Active work |
| Blocked | Waiting on a dependency, with owner |
| In review | Awaiting review or approval |
| Testing | In QA validation |
| Ready for release | Fully tested |
| Done | Completed work |

### 0.3 Priority levels used
Highest, High, Medium.

### 0.4 Dependency types
Technical, Data, Testing, Environment, Approval, Resource.

### 0.5 Card tags used on the board
Carried over, New work, Blocked, Risk, Critical path, No owner, Proposed, External, Accelerate. Quick filters offered: Critical path, Blocked, Carried over, New work, Risk, Proposed.

### 0.6 Sprint calendar and planning assumptions
- Two-week sprints.
- Sprint 23: Mon 26 Oct – Fri 6 Nov 2026 (Active).
- Sprint 24: Mon 9 Nov – Fri 20 Nov 2026 (Projected).
- Sprint 25: Mon 23 Nov – Fri 4 Dec 2026 (Projected).
- BHC-241 was carried over from Sprint 22 with about 4 person-days left.
- BHC-242 is owned by Alex Morgan and BHC-245 by Emily Wilson. BHC-243 and BHC-244 have no owner. The brief names no front-end developer.
- Allocation: Daniel Lee 50%, Alex Morgan 70% (the rest is technical leadership), Jeremy Carter 80%, Priya Shah 80%, Emily Wilson 100%.
- Story points: BHC-241 = 8, BHC-242 = 5, BHC-243 = 5, BHC-244 = 3, BHC-245 = 3, BHC-246 = 5.
- Items TBD-01 to TBD-06 are proposed from the dependency analysis and do not exist in Jira yet.
- US Thanksgiving (Thu 26 – Fri 27 Nov) affects client-side stakeholders. Release target is Tue 1 Dec.
- Velocity history was not provided; the plan assumes about 26 points per sprint (replace with the team's three-sprint average).
- Allocation percentages are assumptions.

---

## 1. TAB 1 — BOARD

The Board tab has a search box, an assignee filter (DL, AM, JC, PS, EW, SM, Unassigned), quick-filter chips, a sprint selector, and a card density toggle (Detailed / Compact). Cards open a detail drawer with the fields below.

### 1.1 Sprint selector and sprint headers

#### Sprint 23 (Active)
- **Dates:** Mon 26 Oct – Fri 6 Nov 2026
- **Time left:** 7 working days left, including today
- **Issues / points:** 11 issues · 39 points
- **Blocked:** 3 (BHC-242, BHC-243, TBD-03)
- **Sprint goal:** Location Search API code-complete against a signed-off contract, results UI built against that contract, and permission edge cases resolved.

#### Sprint 24 (Projected)
- **Dates:** Mon 9 – Fri 20 Nov 2026
- **Time left:** Starts in 7 working days
- **Issues / points:** 8 issues · 34 points
- **Blocked:** 3 (BHC-243, BHC-245, BHC-246)
- **Sprint goal:** Results, map/list sync and permission handling integrated on the integration build, with accessibility validation and E2E testing under way.

#### Sprint 25 (Projected)
- **Dates:** Mon 23 Nov – Fri 4 Dec 2026
- **Time left:** 8 working days for client staff (Thanksgiving)
- **Issues / points:** 7 issues · 31 points
- **Blocked:** 0
- **Sprint goal:** E2E and accessibility signed off, go/no-go on Wed 25 Nov, and Find a Location released on Tue 1 Dec.

### 1.2 Sprint 23 board (card placement by column)

| Column | Cards | Tags per card | Empty-column message |
|---|---|---|---|
| Backlog | BHC-245, BHC-246, TBD-04, TBD-05 | BHC-245: none; BHC-246: Critical path, Risk; TBD-04: Proposed; TBD-05: Proposed, External | — |
| Ready | TBD-01, TBD-02, BHC-244 | TBD-01: Proposed, Accelerate; TBD-02: Proposed; BHC-244: No owner | — |
| In progress | BHC-241 | Carried over, Critical path, Risk (origin: Carried over from Sprint 22) | — |
| Blocked | BHC-242, BHC-243, TBD-03 | BHC-242: Critical path, Blocked; BHC-243: Critical path, Blocked, No owner; TBD-03: Proposed, External, Blocked | — |
| In review | (none) | — | Expected first: TBD-01 contract sign-off, Fri 30 Oct. |
| Testing | (none) | — | Expected first: BHC-241 API tests, Wed 4 Nov, if pairing is approved. |
| Ready for release | (none) | — | Nothing expected this sprint. First candidates are BHC-241 and BHC-244 in Sprint 24. |
| Done | (none) | — | No completions recorded yet. Sprint 22 history was not part of the brief. |

### 1.3 Sprint 24 board (projected)

| Column | Cards | Tags | Projection / notes | Empty-column message |
|---|---|---|---|---|
| Backlog | TBD-06 | New work, Proposed | — | — |
| Ready | (none) | — | — | Nothing ready at sprint start: every new item waits on BHC-242 or BHC-243. |
| In progress | BHC-242 | Carried over, Critical path | Origin: Carried over from Sprint 23. Built against the mock in Sprint 23; live API integration Mon 9 Nov. Blocked by: nothing. | — |
| In progress | TBD-04 | Carried over, Risk, Proposed | Origin: Carried over from Sprint 23. Final deploy and smoke test Mon 9 Nov. | — |
| Blocked | BHC-243 | New work, Blocked, Critical path | Build Tue 10 – Fri 13 Nov once BHC-242 integrates. Blocked: Waits on BHC-242 live integration, Mon 9 Nov. Owner: Alex Morgan. | — |
| Blocked | BHC-245 | New work, Blocked | Validation Mon 16 – Thu 19 Nov. Blocked: Waits on BHC-243, due Fri 13 Nov. Owner: Alex Morgan. | — |
| Blocked | BHC-246 | New work, Risk, Critical path | Main E2E pass Mon 16 – Fri 20 Nov. Blocked: Waits on BHC-243 and the integration build. Earliest start Mon 16 Nov. | — |
| In review | (none) | — | — | BHC-243 code review expected Fri 13 Nov. |
| Testing | BHC-241 | Carried over, Critical path | Origin: Carried over from Sprint 23. Verification on the integration build, Tue 10 Nov. | — |
| Testing | BHC-244 | Carried over | Origin: Carried over from Sprint 23. Cross-browser permission checks on the integration build. | — |
| Ready for release | (none) | — | — | BHC-241 and BHC-244 expected by Wed 11 Nov. |
| Done | (none) | — | — | Completed in Sprint 23 on this plan: TBD-01, TBD-02, TBD-03, TBD-05. |

### 1.4 Sprint 25 board (projected)

| Column | Cards | Tags | Projection / notes | Empty-column message |
|---|---|---|---|---|
| Backlog | (none) | — | — | Next features (provider search, appointment discovery) were not in the brief. Pull them in from the product backlog. |
| Ready | TBD-06 | New work, Proposed | Go/no-go meeting Wed 25 Nov. Blocked by: nothing. | — |
| In progress | (none) | — | — | Release work starts once go/no-go passes. |
| Blocked | (none) | — | — | Nothing blocked on this plan. If the E2E pass slips, BHC-246 lands here and the release moves to Sprint 26. |
| In review | (none) | — | — | Go/no-go evidence pack reviewed with Sarah Mitchell, Wed 25 Nov. |
| Testing | BHC-246 | Carried over, Risk, Critical path | Origin: Carried over from Sprint 24. Defect retest and regression on the release candidate, Mon 23 – Tue 24 Nov. Blocked by: nothing. | — |
| Ready for release | BHC-241, BHC-242, BHC-243, BHC-244, BHC-245 | Carried over | Origin: Awaiting release with the feature (BHC-243 and BHC-245: blocked = nothing) | — |
| Done | (none) | — | — | Completed in Sprint 24 on this plan: TBD-04. |

---

## 2. MASTER WORK ITEM DETAILS (all 11 items + release milestone)

Fields: ID, Title, Type, Owner, Priority, Story points, Critical path flag, Blocked by, Risk, Impact if delayed, Recommended action, Confidence, Dependencies (Depends on / Unblocks, from the dependency table in section 3), Proposals awaiting approval. "Proposed" items do not exist in Jira yet.

### BHC-241 — Implement Location Search API
- **Type:** Story (in Jira)
- **Owner:** Daniel Lee (DL, API Developer)
- **Priority:** Highest
- **Story points:** 8
- **Critical path:** Yes
- **Blocked by:** Nothing
- **Risk:** Single developer at partial availability; carried over from Sprint 22.
- **Impact if delayed:** Blocks BHC-242 integration, BHC-243 and BHC-246. Each day late moves the E2E start by a day.
- **Recommended action:** Pair Jeremy Carter with Daniel on the remaining endpoints. Publish the contract (TBD-01) by Fri 30 Oct. Check burn-down daily.
- **Confidence:** Medium (55%)
- **Depends on:** TBD-03
- **Unblocks:** BHC-242, BHC-243, BHC-246
- **Awaiting approval:** Add Jeremy Carter as pair for 1.5 days.
- **Sprint status:** S23 In progress (carried over from Sprint 22; tags Carried over, Critical path, Risk); S24 Testing; S25 Ready for release.

### BHC-242 — Build Find a Location Results UI
- **Type:** Story (in Jira)
- **Owner:** Alex Morgan (AM, Technical Lead)
- **Priority:** High
- **Story points:** 5
- **Critical path:** Yes
- **Blocked by:** BHC-241: the search API is not on an integration build yet. Owner: Daniel Lee.
- **Impact if delayed:** Blocks BHC-243 and BHC-245. Accessibility and E2E testing cannot start.
- **Recommended action:** Build against the signed contract with a mock server now; switch to the live API when BHC-241 lands (about 1 day).
- **Confidence:** Medium (60%)
- **Depends on:** BHC-241, TBD-01, TBD-02
- **Unblocks:** BHC-243, BHC-245
- **Sprint status:** S23 Blocked; S24 In progress (live API integration Mon 9 Nov); S25 Ready for release.

### BHC-243 — Add Map/List View Synchronization
- **Type:** Story (in Jira)
- **Owner:** Unassigned. Proposed: Alex Morgan (backup Jeremy Carter)
- **Priority:** High
- **Story points:** 5
- **Critical path:** Yes
- **Blocked by:** No owner, and BHC-242 results UI is not built. Owner of the gap: Sarah Mitchell.
- **Impact if delayed:** Direct predecessor of BHC-246. No E2E testing until map and list stay in sync.
- **Recommended action:** Assign an owner now (proposed Alex Morgan, backup Jeremy Carter). Run the map SDK spike this sprint so the build starts the day BHC-242 lands.
- **Confidence:** Low (40%)
- **Depends on:** BHC-242, BHC-241, TBD-05
- **Unblocks:** BHC-245, BHC-246
- **Awaiting approval:** Assign to Alex Morgan, backup Jeremy Carter.
- **Sprint status:** S23 Blocked (tags Critical path, Blocked, No owner); S24 Blocked (build Tue 10 – Fri 13 Nov); S25 Ready for release.

### BHC-244 — Resolve Location Permission Edge Cases
- **Type:** Story (in Jira)
- **Owner:** Unassigned. Proposed: Jeremy Carter (with Priya Shah on UX)
- **Priority:** High
- **Story points:** 3
- **Critical path:** No
- **Blocked by:** Nothing
- **Impact if delayed:** Required before BHC-246. Patients who deny location access would see no results.
- **Recommended action:** Start now; it does not need the API. Cover denied, dismissed, timed-out and unsupported states with ZIP or city fallback.
- **Confidence:** Medium (65%)
- **Depends on:** TBD-02
- **Unblocks:** BHC-246
- **Awaiting approval:** Assign to Jeremy Carter with Priya Shah on UX.
- **Sprint status:** S23 Ready (tag No owner); S24 Testing (cross-browser permission checks on the integration build); S25 Ready for release.

### BHC-245 — Validate Accessibility for Location Results
- **Type:** Story (in Jira)
- **Owner:** Emily Wilson (EW, QA Engineer)
- **Priority:** High
- **Story points:** 3
- **Critical path:** No (on the critical path chain it is a gating item for go/no-go; float 1 day)
- **Blocked by:** Not startable: needs BHC-242 results UI and BHC-243 map/list toggle.
- **Impact if delayed:** Accessibility sign-off gates release. Late findings force UI rework close to go-live.
- **Recommended action:** Shift left: Priya reviews approved designs against WCAG 2.1 AA now; Emily prepares keyboard and screen-reader checks and automated scans.
- **Confidence:** Medium (60%)
- **Depends on:** BHC-242, BHC-243
- **Unblocks:** TBD-06
- **Awaiting approval:** Split: Priya Shah design and automated checks, Emily Wilson manual validation.
- **Sprint status:** S23 Backlog; S24 Blocked (validation Mon 16 – Thu 19 Nov; waits on BHC-243, due Fri 13 Nov; owner Alex Morgan); S25 Ready for release.

### BHC-246 — Complete End-to-End Testing
- **Type:** Story (in Jira)
- **Owner:** Emily Wilson (EW, QA Engineer)
- **Priority:** Highest
- **Story points:** 5
- **Critical path:** Yes
- **Blocked by:** Waits on BHC-241, BHC-243, BHC-244 and an integration build (TBD-04).
- **Impact if delayed:** No release candidate without it. A slip pushes go/no-go into Thanksgiving week.
- **Recommended action:** Write E2E cases from acceptance criteria now. Book the integration environment for Mon 9 Nov. Seed geocoded test locations.
- **Confidence:** Low (40%)
- **Depends on:** BHC-241, BHC-243, BHC-244, TBD-04, TBD-03
- **Unblocks:** TBD-06
- **Awaiting approval:** Plan into Sprint 24.
- **Sprint status:** S23 Backlog (tags Critical path, Risk); S24 Blocked (main E2E pass Mon 16 – Fri 20 Nov; earliest start Mon 16 Nov); S25 Testing (defect retest and regression, Mon 23 – Tue 24 Nov).

### TBD-01 — Sign off Location Search API contract (OpenAPI)
- **Type:** Task (PROPOSED, not in Jira)
- **Owner:** Daniel Lee
- **Approver:** Alex Morgan, Sarah Mitchell
- **Priority:** Highest
- **Story points:** 2
- **Blocked by:** Nothing
- **Impact if delayed:** Without a fixed contract, BHC-242 cannot build against a mock and stays blocked on BHC-241.
- **Recommended action:** Daniel publishes the draft spec by Fri 30 Oct; Alex and Sarah approve within one business day.
- **Confidence:** Medium (70%)
- **Depends on:** None
- **Unblocks:** BHC-242
- **Awaiting approval:** Create as a Jira task.
- **Sprint status:** S23 Ready (tags Proposed, Accelerate); done in Sprint 23 on the recommended plan (signed off Fri 30 Oct).

### TBD-02 — Approve UX for results, map/list and permission-denied states
- **Type:** Task (PROPOSED, not in Jira)
- **Owner:** Priya Shah
- **Approver:** Sarah Mitchell
- **Priority:** High
- **Story points:** 2
- **Blocked by:** Nothing
- **Impact if delayed:** BHC-242 and BHC-244 would be built on unapproved screens and risk rework.
- **Recommended action:** Priya walks Sarah through the states at the next refinement and records approval on the stories.
- **Confidence:** High (75%)
- **Depends on:** None
- **Unblocks:** BHC-242, BHC-244
- **Awaiting approval:** Create as a Jira task.
- **Sprint status:** S23 Ready (tag Proposed); done in Sprint 23 on the recommended plan (approved Mon 2 Nov).

### TBD-03 — Confirm location master data source and geocoding
- **Type:** Task (PROPOSED, not in Jira); marked External
- **Owner:** Unassigned. Proposed: Sarah Mitchell
- **Priority:** Highest
- **Story points:** 2
- **Blocked by:** Unconfirmed: the source system, refresh cadence and coordinate quality for clinic locations are not documented. Likely held by a client data team. Owner: Sarah Mitchell.
- **Impact if delayed:** BHC-241 may return missing or misplaced locations; BHC-246 has no reliable test data.
- **Recommended action:** Sarah confirms the data owner and gets a sample extract by Mon 2 Nov.
- **Confidence:** Low (35%)
- **Depends on:** None
- **Unblocks:** BHC-241, BHC-246
- **Awaiting approval:** Create as a Jira task, owner Sarah Mitchell.
- **Sprint status:** S23 Blocked (tags Proposed, External, Blocked); done in Sprint 23 on the recommended plan (data owner confirmed Mon 2 Nov).

### TBD-04 — Provision integration build and QA environment
- **Type:** Task (PROPOSED, not in Jira)
- **Owner:** Unassigned. Proposed: Alex Morgan
- **Priority:** High
- **Story points:** 3
- **Blocked by:** Nothing
- **Impact if delayed:** QA cannot run BHC-246, or realistic BHC-245 checks, without it.
- **Recommended action:** Set up a pipeline that deploys API and UI to a shared integration environment by Mon 9 Nov.
- **Confidence:** Medium (60%)
- **Depends on:** None
- **Unblocks:** BHC-246
- **Awaiting approval:** Create as a Jira task, owner Alex Morgan.
- **Sprint status:** S23 Backlog (tag Proposed); S24 In progress (carried over from Sprint 23; tags Carried over, Risk, Proposed; final deploy and smoke test Mon 9 Nov); completed in Sprint 24 on this plan.

### TBD-05 — Map SDK key and security review
- **Type:** Task (PROPOSED, not in Jira); marked External
- **Owner:** Unassigned. Proposed: Jeremy Carter
- **Priority:** Medium
- **Story points:** 1
- **Blocked by:** Nothing
- **Impact if delayed:** BHC-243 cannot render the map outside local development.
- **Recommended action:** Raise the key request and security review this week; approval sits outside the team.
- **Confidence:** Medium (55%)
- **Depends on:** None
- **Unblocks:** BHC-243
- **Awaiting approval:** Create as a Jira task, owner Jeremy Carter.
- **Sprint status:** S23 Backlog (tags Proposed, External); approved Fri 6 Nov (external) on the recommended plan.

### TBD-06 — Go/no-go and release readiness checklist
- **Type:** Task (PROPOSED, not in Jira)
- **Owner:** Unassigned. Proposed: Alex Morgan
- **Approver:** Sarah Mitchell
- **Priority:** High
- **Story points:** 2
- **Blocked by:** Waits on BHC-245 and BHC-246 sign-off.
- **Impact if delayed:** No approved release decision; release slips to Sprint 26.
- **Recommended action:** Agree written go/no-go criteria with Sarah in Sprint 24 and hold the decision on Wed 25 Nov.
- **Confidence:** Medium (60%)
- **Depends on:** BHC-245, BHC-246
- **Unblocks:** (release)
- **Awaiting approval:** Create as a Jira task for Sprint 25.
- **Sprint status:** S24 Backlog (tags New work, Proposed; go/no-go criteria agreed); S25 Ready (go/no-go meeting Wed 25 Nov).

### Release milestone — Find a Location go-live
- Recommended plan: Tue 1 Dec 2026 (3 working days of float before Sprint 25 ends).
- As-is: Not reachable in Sprint 25.

---

## 3. TAB 2 — DEPENDENCIES

Arrows run from predecessor to successor. The critical path chain is BHC-241 → BHC-242 → BHC-243 → BHC-246 → TBD-06. In the graph: red outlines = blocked in Sprint 23, amber = at risk, dashed boxes = proposed tasks not yet in Jira.

### 3.1 All dependencies (From → To)

"Brief" = given in the project brief; "Inferred" = inferred by the analysis. Critical path edges are marked ★.

| # | From (predecessor) | To (successor) | Type | Source | Why |
|---|---|---|---|---|---|
| 1 | TBD-03 | BHC-241 | Data | Inferred | Location records and coordinates feed the search API |
| 2 | BHC-241 | BHC-242 ★ | Technical | Brief | The results UI renders API responses |
| 3 | TBD-01 | BHC-242 | Technical | Inferred | A signed contract lets the UI build against a mock |
| 4 | TBD-02 | BHC-242 | Approval | Inferred | Approved screens before build |
| 5 | BHC-242 | BHC-243 ★ | Technical | Inferred | Sync needs the results list in place |
| 6 | BHC-241 | BHC-243 | Data | Inferred | Map pins need latitude, longitude and distance in the payload |
| 7 | TBD-05 | BHC-243 | Approval | Inferred | Map SDK key and security review |
| 8 | TBD-02 | BHC-244 | Approval | Inferred | Approved permission-denied and fallback states |
| 9 | BHC-242 | BHC-245 | Testing | Brief | Accessibility validation runs after UI completion |
| 10 | BHC-243 | BHC-245 | Testing | Inferred | The map/list toggle and focus order are in scope |
| 11 | BHC-241 | BHC-246 | Testing | Brief | E2E needs the live API |
| 12 | BHC-243 | BHC-246 ★ | Testing | Brief | E2E covers map/list sync |
| 13 | BHC-244 | BHC-246 | Testing | Brief | E2E covers permission states |
| 14 | TBD-04 | BHC-246 | Environment | Brief | QA activities require an integration build |
| 15 | TBD-03 | BHC-246 | Data | Inferred | Seeded, geocoded test locations |
| 16 | BHC-245 | TBD-06 | Approval | Inferred | Accessibility sign-off is a go/no-go criterion |
| 17 | BHC-246 | TBD-06 ★ | Approval | Inferred | E2E sign-off is a go/no-go criterion |

### 3.2 Dependency matrix (predecessor rows × successor columns; value = dependency type)

| Predecessor \ Successor | BHC-241 | BHC-242 | BHC-243 | BHC-244 | BHC-245 | BHC-246 | TBD-06 |
|---|---|---|---|---|---|---|---|
| TBD-03 | Data | | | | | Data | |
| TBD-01 | | Technical | | | | | |
| TBD-02 | | Approval | | Approval | | | |
| TBD-05 | | | Approval | | | | |
| TBD-04 | | | | | | Environment | |
| BHC-241 | — | Technical (critical path) | Data | | | Testing | |
| BHC-242 | | — | Technical (critical path) | | Testing | | |
| BHC-243 | | | — | | Testing | Testing (critical path) | |
| BHC-244 | | | | — | | Testing | |
| BHC-245 | | | | | — | | Approval |
| BHC-246 | | | | | | — | Approval (critical path) |

### 3.3 Resource dependencies (people whose time several items share)

| Person | Shared by | Why it matters |
|---|---|---|
| Daniel Lee | BHC-241, TBD-01 | Only API developer, assumed 50% allocated. Both items sit at the start of the chain. |
| Alex Morgan | BHC-242, BHC-243 (proposed), TBD-04 (proposed), TBD-06, code reviews | Technical lead stretched across build, environment and reviews. |
| Emily Wilson | BHC-245 then BHC-246 | One QA engineer runs both in sequence in Sprint 24. |
| Sarah Mitchell | TBD-01, TBD-02, TBD-03, TBD-06, all reassignments | All approvals route through one product owner; out for Thanksgiving. |
| Priya Shah | TBD-02, BHC-244 UX, BHC-245 design checks | Light load; can take part of accessibility validation. |

---

## 4. TAB 3 — CRITICAL PATH

**Critical path:** BHC-241 → BHC-242 → BHC-243 → BHC-246 → go/no-go (TBD-06). Near-critical: TBD-04 integration build, which BHC-246 needs by Mon 16 Nov.

Gantt legend: Critical path; QA; Off the critical path; Proposed task; US Thanksgiving 26–27 Nov; Today = Thu 29 Oct. Sprint bands: Sprint 23 (ends Fri 6 Nov), Sprint 24 (9–20 Nov), Sprint 25 (23 Nov – 4 Dec). Sprint boundaries fall on Mon 9 Nov and Mon 23 Nov.

### 4.1 Recommended plan (schedule)

**Callout:** Recommended plan: go/no-go Wed 25 Nov, release Tue 1 Dec, 3 working days of float before Sprint 25 ends. Pair on BHC-241, sign off the contract this week, build BHC-242 against a mock, assign BHC-243 and BHC-244 now, and start the integration build on Mon 2 Nov.

| Item | Title | Start | End |
|---|---|---|---|
| TBD-03 | Confirm location master data source and geocoding | Thu 29 Oct | Mon 2 Nov |
| TBD-01 | Sign off Location Search API contract (OpenAPI) | Thu 29 Oct | Fri 30 Oct |
| TBD-02 | Approve UX for results, map/list and permission-denied states | Thu 29 Oct | Mon 2 Nov |
| BHC-241 | Implement Location Search API | Thu 29 Oct | Tue 3 Nov |
| BHC-242 | Build Find a Location Results UI | Fri 30 Oct | Mon 9 Nov |
| BHC-244 | Resolve Location Permission Edge Cases | Mon 2 Nov | Wed 4 Nov |
| TBD-05 | Map SDK key and security review | Thu 29 Oct | Fri 6 Nov |
| TBD-04 | Provision integration build and QA environment | Mon 2 Nov | Mon 9 Nov |
| BHC-243 | Add Map/List View Synchronization | Tue 10 Nov | Fri 13 Nov |
| BHC-245 | Validate Accessibility for Location Results | Mon 16 Nov | Thu 19 Nov |
| BHC-246 | Complete End-to-End Testing | Mon 16 Nov | Tue 24 Nov |
| TBD-06 | Go/no-go and release readiness checklist | Mon 23 Nov | Wed 25 Nov |
| Release | Find a Location go-live | Tue 1 Dec | Tue 1 Dec |

### 4.2 As-is schedule

**Callout:** As-is: go/no-go lands Fri 4 Dec with zero float. Any E2E defect pushes the release into Sprint 26. BHC-241 finishes Mon 9 Nov at partial availability, BHC-242 waits for it, BHC-243 waits for an owner, and E2E starts after Thanksgiving.

| Item | Start | End |
|---|---|---|
| TBD-03 | Thu 29 Oct | Fri 6 Nov |
| TBD-01 | Not planned; the contract emerges late with BHC-241 | — |
| TBD-02 | Thu 29 Oct | Fri 6 Nov |
| BHC-241 | Thu 29 Oct | Mon 9 Nov |
| BHC-242 | Tue 10 Nov | Mon 16 Nov |
| BHC-244 | Mon 16 Nov | Wed 18 Nov |
| TBD-05 | Tue 10 Nov | Mon 16 Nov |
| TBD-04 | Mon 16 Nov | Fri 20 Nov |
| BHC-243 | Tue 17 Nov | Fri 20 Nov |
| BHC-245 | Mon 23 Nov | Wed 25 Nov |
| BHC-246 (late) | Mon 30 Nov | Fri 4 Dec |
| TBD-06 (late) | Fri 4 Dec | Fri 4 Dec |
| Release | Not reachable in Sprint 25 | — |

### 4.3 Float on each item (recommended plan)

| Item | Float (days) | Note |
|---|---|---|
| BHC-241 | 0 | Critical. Any slip moves the release. |
| BHC-242 | 0 | Critical. Integration day is Mon 9 Nov. |
| BHC-243 | 0 | Critical. Needs an owner and the map key by Fri 6 Nov. |
| BHC-246 | 0 | Critical. Needs the integration build by Mon 16 Nov. |
| TBD-04 | 5 | Must be ready by Mon 16 Nov; due Mon 9 Nov. |
| BHC-244 | 7 | Needed by Mon 16 Nov; finishes Wed 4 Nov. |
| BHC-245 | 1 | Gates go/no-go; finishes Thu 19 Nov. |
| TBD-05 | 0 to BHC-243 | External approval. Treat as critical. |

### 4.4 What moves the end date
1. **BHC-241 is the only start of the chain.** At Daniel Lee's current availability it finishes Mon 9 Nov. Pairing finishes it Tue 3 Nov and gives the chain 4 working days back.
2. **BHC-242 can start before BHC-241 finishes** if the API contract (TBD-01) is signed off this week. Building against a mock turns a finish-to-start link into a 1-day integration step.
3. **BHC-243 has no owner.** Every day it waits after BHC-242 lands is a day added to the release.
4. **BHC-246 needs an integration build** (TBD-04) by Mon 16 Nov. Starting the environment work now keeps it off the critical path.
5. **Thanksgiving removes 2 client-side days** from Sprint 25, so go/no-go should land by Wed 25 Nov.

---

## 5. TAB 4 — RESOURCES

Available days = working days in the window × assumed allocation. Utilization above 100% means the work does not fit. RAG: green below 85%, amber 85–100%, red above 100%.

### 5.1 Sprint 23 (remaining window Thu 29 Oct – Fri 6 Nov, 7 working days)

#### Current assignments

| Person | Role | Allocation | Available (days) | Planned (days) | Utilization | Work |
|---|---|---|---|---|---|---|
| Daniel Lee | API Developer | 50% | 3.5 | 4.5 | 129% (red) | BHC-241 (4d), contract draft (0.5d) |
| Alex Morgan | Technical Lead | 70% | 4.9 | 4.0 | 82% (green) | BHC-242 (4d), waiting on the API |
| Jeremy Carter | Technical Consultant | 80% | 5.6 | 0.0 | 0% (green) | No assigned stories |
| Priya Shah | UX Designer | 80% | 5.6 | 1.5 | 27% (green) | TBD-02 designs (1.5d) |
| Emily Wilson | QA Engineer | 100% | 7.0 | 1.5 | 21% (green) | Test preparation while waiting for a build |
| Sarah Mitchell | Product Owner | — | — | — | — | Decisions, not build days. 6 decisions by Mon 2 Nov: contract, designs, data owner, three reassignments |

#### Recommended assignments

| Person | Role | Allocation | Available (days) | Planned (days) | Utilization | Work |
|---|---|---|---|---|---|---|
| Daniel Lee | API Developer | 50% | 3.5 | 3.0 | 86% (amber) | BHC-241 paired (2.5d), TBD-01 (0.5d) |
| Alex Morgan | Technical Lead | 70% | 4.9 | 4.5 | 92% (amber) | BHC-242 against mock (3.5d), TBD-04 environment (1d) |
| Jeremy Carter | Technical Consultant | 80% | 5.6 | 4.5 | 80% (green) | Pair on BHC-241 (1.5d), BHC-244 (2d), TBD-05 (0.5d), map SDK spike (0.5d) |
| Priya Shah | UX Designer | 80% | 5.6 | 3.0 | 54% (green) | TBD-02 (1.5d), BHC-244 UX (0.5d), accessibility design review (1d) |
| Emily Wilson | QA Engineer | 100% | 7.0 | 5.0 | 71% (green) | E2E cases (2d), accessibility checklist and scans (1d), BHC-241 API tests (1.5d), BHC-244 (0.5d) |
| Sarah Mitchell | Product Owner | — | — | — | — | Decisions, not build days. 6 decisions by Mon 2 Nov: contract, designs, data owner, three reassignments |

### 5.2 Sprint 24 (Mon 9 – Fri 20 Nov, 10 working days)

#### Current assignments

| Person | Role | Allocation | Available (days) | Planned (days) | Utilization | Work |
|---|---|---|---|---|---|---|
| Daniel Lee | API Developer | 50% | 5.0 | 4.0 | 80% (green) | BHC-241 finish (1d), defect support (3d) |
| Alex Morgan | Technical Lead | 70% | 7.0 | 9.0 | 129% (red) | BHC-242 (5d), BHC-243 (4d) |
| Jeremy Carter | Technical Consultant | 80% | 8.0 | 3.0 | 38% (green) | BHC-244 (3d), if picked up |
| Priya Shah | UX Designer | 80% | 8.0 | 1.0 | 13% (green) | Design QA (1d) |
| Emily Wilson | QA Engineer | 100% | 10.0 | 6.0 | 60% (green) | BHC-241, 242, 244 testing (3d), environment smoke (1d), prep (2d); BHC-245 and 246 slip to Sprint 25 |
| Sarah Mitchell | Product Owner | — | — | — | — | Decisions, not build days. Go/no-go criteria agreed by Fri 20 Nov; review BHC-245 findings |

#### Recommended assignments

| Person | Role | Allocation | Available (days) | Planned (days) | Utilization | Work |
|---|---|---|---|---|---|---|
| Daniel Lee | API Developer | 50% | 5.0 | 3.0 | 60% (green) | BHC-241 fixes (1d), API defect support (2d) |
| Alex Morgan | Technical Lead | 70% | 7.0 | 6.0 | 86% (amber) | BHC-242 integration (1d), BHC-243 (4d), TBD-04 handover (0.5d), TBD-06 prep (0.5d) |
| Jeremy Carter | Technical Consultant | 80% | 8.0 | 3.5 | 44% (green) | BHC-243 backup (1d), BHC-244 fixes (0.5d), E2E automation (2d) |
| Priya Shah | UX Designer | 80% | 8.0 | 2.5 | 31% (green) | BHC-245 design checks (1.5d), design QA (1d) |
| Emily Wilson | QA Engineer | 100% | 10.0 | 10.0 | 100% (amber) | BHC-241 and 244 verification (1.5d), BHC-245 manual (2d), BHC-246 (5d), retests (1.5d) |
| Sarah Mitchell | Product Owner | — | — | — | — | Decisions, not build days. Go/no-go criteria agreed by Fri 20 Nov; review BHC-245 findings |

(Utilization percentages are computed as planned ÷ available, rounded, as the artifact calculates them.)

### 5.3 Resource conflicts
- **Daniel Lee** is the only API developer and is at partial availability. BHC-241 and the contract (TBD-01) both need him this week: 4.5 days of work against 3.5 available.
- **Alex Morgan** holds BHC-242 now. If BHC-243 also defaults to him in Sprint 24 with no help, he carries 9 days against 7 available.
- **Emily Wilson** runs accessibility validation and E2E in sequence. In Sprint 24 that is a full 10 of 10 days, with no room for defect retests.
- **Jeremy Carter** has no assigned stories this sprint. He is the obvious source of capacity for pairing, BHC-244 and the map key request.
- **Sarah Mitchell** approves the contract, the designs, the data source, all reassignments and go/no-go. Six decisions are needed by Mon 2 Nov.

### 5.4 Availability and leave

| Who | Window | Effect | Source |
|---|---|---|---|
| Daniel Lee | Sprint 23 onward | Assumed 50% allocation. Stretches BHC-241 to Mon 9 Nov unless paired. | Assumed |
| Client stakeholders, incl. Sarah Mitchell | Thu 26 – Fri 27 Nov | US Thanksgiving. No approvals or UAT feedback; go/no-go before Wed 25 Nov. | Calendar |
| Rest of team | Sprints 23–25 | Planned leave not provided in the brief. Check calendars before committing Sprint 24. | Unknown |

---

## 6. TAB 5 — RISK DASHBOARD

### 6.1 Top 5 delivery risks

| ID | Risk | Likelihood | Impact | Owner | Trigger | Mitigation |
|---|---|---|---|---|---|---|
| R1 | API readiness delay (BHC-241) | High | High | Daniel Lee / Alex Morgan | BHC-241 not code-complete by Tue 3 Nov | Contract-first with a mock for BHC-242; pair Jeremy Carter; daily burn-down. |
| R2 | Daniel Lee availability: one API developer at partial allocation | High | High | Alex Morgan | Fewer than 3 available days this sprint | Pairing and a written API runbook so Jeremy can cover; confirm allocation with his manager. |
| R3 | Ownership gaps on BHC-243, BHC-244 and the enabling tasks | High | Medium | Sarah Mitchell | No owner by Mon 2 Nov | Approve the proposed owners; refuse new blocked items without a named owner. |
| R4 | Testing sequence: one QA engineer, no integration build yet | Medium | High | Emily Wilson / Alex Morgan | Integration build not live by Mon 9 Nov | Start TBD-04 now; write E2E cases now; split BHC-245 with Priya Shah; Jeremy automates E2E. |
| R5 | Approvals and external dependencies (contract, designs, map key, location data) plus Thanksgiving | Medium | High | Sarah Mitchell | Any approval open for more than 2 business days | Fixed decision slots; escalate external items in week 1; hold go/no-go Wed 25 Nov. |

### 6.2 Risk heat map placement (Likelihood × Impact)
- High likelihood / High impact: R1, R2
- High likelihood / Medium impact: R3
- Medium likelihood / High impact: R4, R5
- All other cells empty.

### 6.3 Sprint 23 health

| Dimension | RAG | Detail |
|---|---|---|
| Sprint goal | At risk (amber) | Holds only if the contract is signed off by Fri 30 Oct and BHC-241 gets a pair. |
| Critical path | Slipping (red) | As-is, go/no-go lands Fri 4 Dec with no float. |
| Blocked items | 3 of 11 (red) | BHC-242, BHC-243, TBD-03. |
| Ownership gaps | 5 items (red) | BHC-243, BHC-244, TBD-03, TBD-04, TBD-05. |
| Testing readiness | Not ready (red) | No integration build or test data yet. |
| Deployment readiness | Not ready (red) | No release candidate. Target go/no-go Wed 25 Nov. |

### 6.4 Most likely to miss the sprint goal
- **BHC-241:** Starts the critical path with one developer at partial availability.
- **BHC-242:** Blocked today; everything in the UI chain waits on it.
- **TBD-03:** An unconfirmed location data source can make the API return wrong or missing clinics late in testing.

### 6.5 Accelerate
- **TBD-01:** Contract sign-off by Fri 30 Oct unblocks BHC-242 immediately.
- **BHC-241:** Pair Jeremy Carter with Daniel Lee to finish by Tue 3 Nov.
- **TBD-04:** Integration build by Mon 9 Nov so QA is not waiting in Sprint 24.
- **TBD-05:** Map key and security review have outside lead time; raise them this week.

### 6.6 Run in parallel
- **BHC-242** against a mock, alongside BHC-241.
- **BHC-244** now. It has no API dependency.
- **BHC-246** test case writing now, from acceptance criteria.
- **BHC-245** design-level accessibility review now, on approved designs.
- **TBD-04** environment setup alongside development.

### 6.7 Recommendations to reduce delivery risk
1. Approve owners for BHC-243 and BHC-244 at the next stand-up.
2. Adopt contract-first delivery: no UI story waits on a running API again.
3. Add a 2-business-day turnaround for approvals and book fixed decision slots with Sarah Mitchell.
4. Split BHC-245 between Priya Shah (design and automated checks) and Emily Wilson (screen reader and keyboard).
5. Hold go/no-go on Wed 25 Nov, before Thanksgiving, with written criteria (TBD-06).
6. Track BHC-241 burn-down daily; escalate if it is not code-complete by Tue 3 Nov.

---

## 7. TAB 6 — SPRINT PLAN

### 7.1 Sprint planning summary

| Topic | Detail |
|---|---|
| Sprint goal (23) | Location Search API code-complete against a signed-off contract, results UI built against that contract, and permission edge cases resolved. |
| Critical path | BHC-241 → BHC-242 → BHC-243 → BHC-246 → TBD-06 go/no-go. Near-critical: TBD-04 integration build, which BHC-246 needs by Mon 16 Nov. |
| High-risk items | BHC-241 (single owner, partial availability), BHC-243 (no owner), BHC-246 (four predecessors and an environment), TBD-03 (unconfirmed data source). |
| Resource constraints | Daniel Lee over capacity at 129% this sprint. Alex Morgan reaches 129% in Sprint 24 if he takes BHC-243 alone. Emily Wilson at 100% in Sprint 24. Jeremy Carter currently unassigned. |
| Alternative ownership | See the proposals in section 7.5. All need approval. |
| Testing readiness | Not ready (red). Earliest E2E start is Mon 16 Nov on the recommended plan, Mon 30 Nov as-is. |
| Deployment readiness | Not ready (red). Release candidate expected Fri 20 Nov, go/no-go Wed 25 Nov, release Tue 1 Dec on the recommended plan. |

### 7.2 Testing readiness

| Check | Status | State | Item / date |
|---|---|---|---|
| Integration build available | Red | Not started | TBD-04, due Mon 9 Nov |
| API available to test | Amber | In progress | BHC-241, code-complete Tue 3 Nov |
| Geocoded test locations seeded | Red | Unconfirmed | TBD-03, data owner by Mon 2 Nov |
| E2E test cases written | Amber | Not started | BHC-246, can start today |
| Accessibility checklist and scans | Amber | Not started | BHC-245, prep this sprint |
| Browser and device matrix for permissions | Amber | Not defined | BHC-244 |

### 7.3 Deployment readiness

| Check | Status | State | Item / date |
|---|---|---|---|
| Release candidate build | Red | None | Expected Fri 20 Nov |
| E2E sign-off | Red | Pending | BHC-246, Tue 24 Nov |
| Accessibility sign-off | Red | Pending | BHC-245, Thu 19 Nov |
| Map key and security review | Amber | Pending | TBD-05, Fri 6 Nov |
| Feature flag or staged rollout | Amber | Not defined | TBD-06 checklist |
| Rollback plan | Amber | Not defined | TBD-06 checklist |
| Go/no-go approval | Amber | Not scheduled | Sarah Mitchell, Wed 25 Nov |

### 7.4 Recommended sprint plan (committed items per sprint)

Points are estimates. Velocity history was not provided; the plan assumes about 26 points per sprint.

#### Sprint 23 · Mon 26 Oct – Fri 6 Nov 2026
**Goal:** Location Search API code-complete against a signed-off contract, results UI built against that contract, and permission edge cases resolved.

| Item | Title | Marker | Points | Owner | Exit state |
|---|---|---|---|---|---|
| BHC-241 | Implement Location Search API | Carried over | 8 | Daniel Lee | Code-complete Tue 3 Nov, tested Wed 4 Nov |
| TBD-01 | Sign off Location Search API contract (OpenAPI) | New work | 2 | Daniel Lee | Signed off Fri 30 Oct |
| TBD-02 | Approve UX for results, map/list and permission-denied states | New work | 2 | Priya Shah | Approved Mon 2 Nov |
| TBD-03 | Confirm location master data source and geocoding | Risk item | 2 | Sarah Mitchell (proposed) | Data owner confirmed Mon 2 Nov |
| TBD-05 | Map SDK key and security review | New work | 1 | Jeremy Carter (proposed) | Approved Fri 6 Nov (external) |
| BHC-244 | Resolve Location Permission Edge Cases | New work | 3 | Jeremy Carter (proposed) | Done Wed 4 Nov, tested in Sprint 24 |
| BHC-242 | Build Find a Location Results UI | Dependency chain (Critical path) | 5 | Alex Morgan | Built against mock; integrates Mon 9 Nov |
| TBD-04 | Provision integration build and QA environment | New work | 3 | Alex Morgan (proposed) | Environment live Mon 9 Nov |

#### Sprint 24 · Mon 9 – Fri 20 Nov 2026
**Goal:** Results, map/list sync and permission handling integrated on the integration build, with accessibility validation and E2E testing under way.

| Item | Title | Marker | Points | Owner | Exit state |
|---|---|---|---|---|---|
| BHC-242 | Build Find a Location Results UI | Carried over | 5 | Alex Morgan | Live API integration Mon 9 Nov |
| BHC-241 | Implement Location Search API | Carried over | 8 | Daniel Lee | Verification on integration build |
| BHC-244 | Resolve Location Permission Edge Cases | Carried over | 3 | Jeremy Carter (proposed) | Verification on integration build |
| TBD-04 | Provision integration build and QA environment | Carried over | 3 | Alex Morgan (proposed) | Smoke test Mon 9 Nov |
| BHC-243 | Add Map/List View Synchronization | Blocked work | 5 | Alex Morgan (proposed) | Starts Tue 10 Nov after BHC-242 |
| BHC-245 | Validate Accessibility for Location Results | Blocked work | 3 | Emily Wilson | Starts Mon 16 Nov after BHC-243 |
| BHC-246 | Complete End-to-End Testing | Risk item | 5 | Emily Wilson | Main E2E pass Mon 16 – Fri 20 Nov |
| TBD-06 | Go/no-go and release readiness checklist | New work | 2 | Alex Morgan (proposed) | Go/no-go criteria agreed |

#### Sprint 25 · Mon 23 Nov – Fri 4 Dec 2026
**Goal:** E2E and accessibility signed off, go/no-go on Wed 25 Nov, and Find a Location released on Tue 1 Dec.

| Item | Title | Marker | Points | Owner | Exit state |
|---|---|---|---|---|---|
| BHC-246 | Complete End-to-End Testing | Carried over | 5 | Emily Wilson | Regression on release candidate, Tue 24 Nov |
| TBD-06 | Go/no-go and release readiness checklist | New work | 2 | Alex Morgan (proposed) | Go/no-go Wed 25 Nov |
| BHC-241 to BHC-245 | Find a Location stories | Carried over | — | Various | Ready for release; deploy Tue 1 Dec |

### 7.5 Changes awaiting approval (none applied; Jira unchanged)

| Item | Proposed change | Why | Status |
|---|---|---|---|
| BHC-243 | Assign to Alex Morgan; backup Jeremy Carter | Removes the ownership gap on the critical path | Awaiting approval |
| BHC-244 | Assign to Jeremy Carter, with Priya Shah on UX | Uses spare capacity; starts work that has no API dependency | Awaiting approval |
| BHC-241 | Add Jeremy Carter as pair for 1.5 days | Finishes the API Tue 3 Nov instead of Mon 9 Nov | Awaiting approval |
| BHC-245 | Split: Priya Shah design and automated checks, Emily Wilson manual validation | Removes the QA bottleneck in Sprint 24 | Awaiting approval |
| TBD-01 to TBD-06 | Create six tasks in Jira with the proposed owners | Makes hidden dependencies visible and owned | Awaiting approval |
| Sprint 24 and 25 scope | Plan BHC-243, BHC-245, BHC-246 into Sprint 24 and TBD-06 into Sprint 25 | Locks the recommended sequence | Awaiting approval |

### 7.6 Planning assumptions
(See section 0.6, identical to the artifact's "Planning assumptions" list.)

---

## 8. KEY DATES QUICK REFERENCE

| Date | Event |
|---|---|
| Thu 29 Oct 2026 | "Today" in the artifact |
| Fri 30 Oct | TBD-01 API contract sign-off |
| Mon 2 Nov | Data owner confirmed (TBD-03); designs approved (TBD-02); owners decided (6 decisions by Sarah Mitchell); TBD-04 environment work starts |
| Tue 3 Nov | BHC-241 code-complete (with pairing) |
| Wed 4 Nov | BHC-241 API tests; BHC-244 done |
| Fri 6 Nov | Sprint 23 ends; TBD-05 map key approved (external) |
| Mon 9 Nov | Sprint 24 starts; BHC-242 live API integration; TBD-04 integration environment live; as-is date BHC-241 would finish |
| Tue 10 Nov | BHC-243 build starts; BHC-241 verification |
| Wed 11 Nov | BHC-241 and BHC-244 expected ready for release |
| Fri 13 Nov | BHC-243 code-complete / code review |
| Mon 16 Nov | BHC-245 and BHC-246 start (integration build needed) |
| Thu 19 Nov | BHC-245 accessibility sign-off |
| Fri 20 Nov | Sprint 24 ends; release candidate expected; go/no-go criteria agreed |
| Mon 23 Nov | Sprint 25 starts |
| Tue 24 Nov | BHC-246 E2E sign-off / regression |
| Wed 25 Nov | Go/no-go meeting (recommended) |
| Thu 26 – Fri 27 Nov | US Thanksgiving (no client approvals) |
| Mon 30 Nov | As-is earliest E2E start |
| Tue 1 Dec | Release (recommended plan) |
| Fri 4 Dec | Sprint 25 ends; as-is go/no-go with zero float |
