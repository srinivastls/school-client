# API Call Optimization Audit

## Scope and approach

Reviewed the shared Axios client, API service modules, React Query setup, and screen/component request triggers. This is a source-level audit; request counts were not measured against a running backend or device.

The app has a shared Axios client in `services/client.ts` and a `QueryClient` in `App.tsx`, but the client is constructed without default cache policies. Request retries after token expiry are already coalesced through one shared refresh promise and are not an optimization target.

## Highest-value opportunities

### 1. Reuse the current academic year

`screens/principal/PrincipalAcademicsScreen.tsx` calls `getCurrentAcademicYear()` separately from nine module-tile handlers (lines 77–253). `screens/teacher/TeacherDashboard.tsx` calls the same endpoint from both the Reports and Results handlers (lines 413–434). Other screens also request current or all academic years independently.

**Recommendation:** Put the current academic year in a shared query/cache keyed by school and academic year state; have module navigation reuse it. Invalidate after academic-year administration changes the current year. Avoid caching indefinitely because a principal may switch the current year.

**Expected impact:** Avoid repeated identical lookups when entering multiple modules in one session, and when returning to a module before the cache expires.

### 2. Remove the extra focus refetch in `ClassList`

`components/ClassList.tsx` uses `useQuery` with key `["classList", academicYearId]` and also calls `refetch()` whenever the component is focused (lines 58–79). With no `staleTime`, React Query considers cached data stale immediately. A screen focus therefore causes a network refresh even when the data has not changed; initial mount/focus may also request the same key through both query startup and the focus effect.

**Recommendation:** Remove the unconditional focus refetch and use a modest stale time for class lists. Invalidate this key after class/section mutations. Keep the existing explicit retry path. React Query may deduplicate concurrent requests for the same key, so measure whether initial mount actually creates two wire requests; the unconditional focus refetch on later returns is the clearer avoidable call.

### 3. Do not reload “today” attendance when changing the history month

`screens/teacher/TeacherMyAttendanceScreen.tsx` loads month-specific history and current-day attendance together via `Promise.all` (lines 67–82). The month selector calls this loader again, so each month change re-fetches `/teacher-attendance/my-attendance/today`, even though the current-day result is independent of the selected history month. The service exposes these as separate endpoints in `services/teacherServices.ts` (lines 647–666).

**Recommendation:** Cache today’s attendance separately from month history, or load it once per screen session and refresh it only on pull-to-refresh or an explicit attendance update.

**Expected impact:** One fewer request for every month navigation after the initial load.

### 4. Share registration-options cache with admin registration

`screens/StudentRegistrationFormScreen.tsx` and `screens/EditStudentScreen.tsx` already use the same React Query key, `["student-registration-options"]`, with a five-minute stale time. `screens/admin/AdminStudentRegistration.tsx` instead calls `getRegistrationOptions()` imperatively on mount (lines 143–146), bypassing that cache.

**Recommendation:** Move the admin form to the same query key and stale-time policy, keeping its existing error handling and field initialization. Invalidate the key only when registration-option data is actually changed.

**Expected impact:** Reuse recently fetched academic-year/class/section options when navigating between registration flows.

### 5. Normalize report-card options fetching and caching

Principal report-card management, principal analytics, and teacher report-card screens each fetch options on mount through local `useEffect` state (for example `screens/principal/PrincipalReportCardsScreen.tsx:17–18`, `screens/principal/PrincipalReportCardAnalyticsScreen.tsx:34`, and `screens/teacher/TeacherReportCardsScreen.tsx:16–17`). If these screens are unmounted and mounted again, their options are fetched again. Principal management and analytics option types contain the same academic-year/exam/class data, but currently use different service endpoints.

**Recommendation:** Use query keys that include role and `academicYearId`, with a short stale time, for each options endpoint. Confirm with the backend whether the two principal options endpoints perform duplicate work before considering a single shared endpoint; their similar response shapes alone do not prove their semantics or authorization rules are interchangeable.

**Expected impact:** Avoid repeat options requests on short-term remounts. Does not reduce the initial request for each distinct endpoint.

## Additional opportunities and constraints

### Finance totals

`screens/principal/PrincipalFinanceScreen.tsx` issues three requests to `txnServices.getTotalTxnAmount()` at initial load and on refresh (lines 165–232 and 329–333): daily, weekly, and monthly totals. The service accepts a date array, but `types/txnApiTypes.ts` types the response as a single number.

**Recommendation:** If reducing this to one HTTP call is important, add/confirm a backend endpoint that returns all requested period totals in one response. Sending the union of dates to the current endpoint cannot safely produce three distinct totals from a single scalar.

### Centralize sensible query defaults

`App.tsx` creates `new QueryClient()` without defaults (line 328). Several screens explicitly set `staleTime`, but most query-backed screens do not, so their data is immediately stale and can refetch on mount/focus under React Query defaults.

**Recommendation:** Set conservative, data-class-specific defaults rather than a blanket long cache: longer for lookup/reference data; short for dashboard summaries; explicit invalidation/refetch for attendance, finance, and other frequently changing records. Audit mutations so stale data is not retained when a write succeeds.

## Same-screen APIs: merge candidates

`Promise.all` and `Promise.allSettled` make requests concurrent; they reduce waiting time, not the number of HTTP requests. Reducing the request count requires either reusing cached data, avoiding an unnecessary request, or adding a backend endpoint that returns a composite response. Do not serialize currently parallel independent calls to make them appear merged.

### Clear client-side request reduction

#### Section management student-count N+1 requests

`screens/SectionManagementScreen.tsx` loads section assignments, then `studentCountsQuery` calls `sectionServices.getStudentsBySection(sectionId)` once for every section (around lines 204–235). This is an N+1 pattern on one screen. The assignments response type already has an optional `totalStudents` field (`services/sectionServices.ts`, `ClassTeacherAssignmentSection` extends `Section`), and the screen already falls back to that field if an individual count request fails.

**Recommendation:** Check that the class-teacher assignments endpoint populates `totalStudents` in production. If it does, use those counts directly and remove the per-section requests. If not, add/populate the count on that existing list response or add one batch-count endpoint; do not make a sequential loop of the existing per-section endpoint.

**Expected impact:** Replace one request per section with zero additional requests (when list data includes counts), or one batch request.

#### Exam subject and timetable list effects start unfiltered

`screens/principal/ExamSubjectsScreen.tsx` and `screens/principal/ExamTimetableScreen.tsx` initially have empty exam/class selections. Their `loadRows`/`loadEntries` effects only guard on `academicYearId`, so they can request unfiltered rows and subjects while the options request is still loading. Once the options response initializes the first exam and class, the dependent callback runs again with filters, issuing the filtered requests as well.

**Recommendation:** Gate the row/entry load until the base options have loaded and the intended initial selections are set. If the screen should initially show all rows, explicitly choose that behavior and avoid the second filtered fetch on startup. This is a frontend fix and does not require a new endpoint.

**Expected impact:** Avoid up to two broad, unfiltered requests per screen entry (one row list and one subject list), subject to confirming event order with network telemetry.

### Backend composite-response candidates

#### Principal dashboard summary

`screens/principal/PrincipalDashboard.tsx` loads students, teachers, parents, and current academic year concurrently, then loads classes after the year arrives (around lines 214–250). The screen only derives totals from these responses, so it downloads full list payloads merely to count records.

**Recommendation:** Add a principal dashboard-summary endpoint returning the four counts, computed server-side. This can replace up to five requests and avoids transferring full student/teacher/parent lists for summary cards. Keep list endpoints for screens that actually display the records.

#### Exam setup bootstrap

`screens/principal/ExamSetupScreen.tsx` loads `principalExamServices.getOptions(academicYearId)` and `getExams(academicYearId)` together. The options call provides academic-year name and exam types; the other call returns the exam list.

**Recommendation:** Consider one read-only bootstrap endpoint returning `{ academicYear, examTypes, exams }`. Alternatively, include these values in an existing endpoint only if its authorization, filtering, and response size remain appropriate.

#### Exam subjects and exam timetable bootstrap/data

Each of `screens/principal/ExamSubjectsScreen.tsx` and `screens/principal/ExamTimetableScreen.tsx` loads base options plus classes, then loads rows/entries plus subject options. A clean initial load is four requests per screen across those two phases; the unfiltered-startup issue above can add up to two more. Both screens fetch classes via `principalSubjectServices.getClasses`; their exam-specific options endpoints return academic year and exams. Their selected-filter data requests also fetch subject options separately from rows/entries.

**Recommendation:** First remove the premature unfiltered loads. Then consider a base-options response that includes classes, and a selected-class response that includes both matching rows/entries and subject options. This can reduce the stable startup path from four calls to two. Confirm backend query cost and payload shape; changing client code alone cannot combine these endpoints.

#### Teacher-subject mapping bootstrap

`screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` loads teachers and academic years together, then loads class/subject/section options and mappings for the selected year together. That is four calls for initial setup, of which year-specific options already contain classes with subjects and sections.

**Recommendation:** Reuse the shared academic-year cache from the earlier section. If backend consolidation is warranted, return teacher/year bootstrap data together and include mappings with year-specific mapping options. Keep mappings current after writes; a combined response should not force unnecessary refetches of the teacher directory.

#### Principal subject management bootstrap

`screens/principal/PrincipalSubjectManagementScreen.tsx` loads class rows and all subject rows for the academic year in parallel. If these screens are frequently opened and both datasets are needed together, a single subject-management options endpoint could return both. Otherwise, separate keyed caching is lower risk and prevents downloading unrelated subjects for class-only use.

#### Class-teacher assignment mutation refresh

`screens/principal/PrincipalClassTeachersScreen.tsx` reloads the full assignment list and available-teacher list after assigning or removing one teacher (around lines 495–525 and 716–785). This is two requests per successful mutation.

**Recommendation:** Update the changed assignment locally from the mutation response and update the affected teacher’s assignment count locally, or have the mutation response include the updated assignment plus teacher counts. Keep a full refresh as an explicit recovery action rather than the normal success path.

### Same-screen calls to keep separate unless backend semantics change

- `screens/teacher/TeacherMyAttendanceScreen.tsx` has month history and today status. Keep separate because changing the history month should not require refreshing today status; cache today independently as described above.
- The three finance totals are distinct date ranges. A one-call implementation needs a backend summary response with three named totals; combining their dates into the current scalar-returning endpoint would not preserve the UI meaning.

- `screens/StudentDetails.tsx` loads a student record and transactions separately; these are different resources. Combine only if the student-details endpoint can include transaction history without substantially increasing payloads.
- `screens/teacher/TeacherMarksEntryScreen.tsx` loads marks for a selected section/subject/exam after options are available. The request depends on the selection; caching by all three IDs is preferable to bundling a large marks dataset for every option.
- `screens/PromotionDemotion.tsx` intentionally loads the current year, available years, and promotion data; these are different datasets and should not be collapsed without backend support.

## Recommended implementation order

1. Instrument development builds to count requests by endpoint and screen/trigger; compare cold entry, back-navigation, filter changes, and pull-to-refresh.
2. Cache current academic year and share registration options.
3. Remove unconditional `ClassList` focus fetching and separate today attendance from month history.
4. Remove the section-count N+1 and unfiltered initial exam-row/entry requests.
5. Add short-lived caching for report-card options and other stable lookup data.
6. Assess backend aggregation for dashboard, finance, and exam screens using measured endpoint cost and payload semantics.

## Validation note

This audit makes no API or UI changes. Request savings are recommendations; verify them with endpoint-level telemetry before/after implementation. Do not log authorization headers or sensitive response bodies while instrumenting.
