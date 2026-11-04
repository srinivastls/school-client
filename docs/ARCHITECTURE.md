# ShikshaVega Architecture and Feature Documentation

> **Generated documentation.** This file is generated from the current source tree. Run `npm run docs:generate` after adding or removing screens, services, components, hooks, routes, or dependencies.
>
> Status: automatically generated from the current source tree

## 1. Product scope

ShikshaVega is a React Native + Expo school-management client. It provides role-based workflows for platform administrators, school administrators, principals, teachers, and parents. The client communicates with the school backend through the shared Axios client in `services/client.ts`, persists authentication through Zustand/AsyncStorage, and uses React Navigation for screen transitions.

## 2. Runtime architecture

| Layer | Responsibility | Main locations |
|---|---|---|
| Application shell | Bootstrapping, hydration, navigation container, React Query and Paper providers, session-expiry handling | `App.tsx` |
| Navigation | Route names, common modules, role-aware navigation bar, registered stack routes | `types/screenTypes.ts`, `navigation/`, `components/ModuleNavigationBar.tsx` |
| Screens | Role-specific user journeys and UI state | `screens/` |
| Services | API calls and response shaping; screens should call services rather than Axios directly | `services/` |
| State | Authenticated user/session state and persistence | `store/useUserStore.ts`, `storage.ts` |
| Shared UI | Layout, cards, forms, confirmations, icons, navigation primitives | `components/`, `styles/`, `theme/` |
| Types | Route params and API/domain types | `types/` |
| Utilities | Formatting, validation, date, number, and student/user helpers | `utils/` |

### Request and authentication flow

1. The application hydrates the user store from AsyncStorage.
2. Screens call a domain service from `services/`.
3. The service uses the shared `api` Axios instance.
4. The request interceptor reads the access token and sends it as `x-access-token`.
5. A `401 TOKEN_EXPIRED` response performs one shared refresh request and retries the original request once.
6. Invalid refresh credentials invoke the session-expiry bridge and return the user to Login.
7. React Query manages server-state caching and invalidation in feature screens.

## 3. Roles and feature areas

| Role | Primary capabilities |
|---|---|
| Platform administrator | Dashboard, schools, school details, principals, school lifecycle, platform profile |
| School administrator | Dashboard, students, staff, attendance, leave approvals, finance, communication, reports, settings, bulk import |
| Principal | Dashboard, students, teachers, parents, classes, finance, academic years, subjects, exams, timetables, attendance, results, promotions, reports |
| Teacher | Dashboard, assigned classes/students, attendance, leave, timetable, marks, report cards, student performance |
| Parent | Dashboard, child details, results, profile and fee-related views exposed by navigation |

Feature groups represented in the source include:

- Identity and session management
- Student registration, editing, details, promotion/demotion, and fee history
- Class, section, teacher-subject mapping, and timetable management
- Attendance and leave workflows
- Finance, fee collection, pending dues, defaulters, invoices, and transactions
- Academic years, exams, subjects, results, analytics, and report cards
- Bulk import/export and staff creation
- Coupons and school/platform administration
- Parent child dashboards and published results
- Thermal printing adapters for native and web platforms

## 4. Navigation model

Route names declared in `types/screenTypes.ts`:

- Home = `Home`
- Login = `Login`
- Signup = `Signup`
- CreateCoupon = `CreateCoupon`
- CouponList = `CouponList`
- AdminList = `AdminList`
- StudentRegistrationForm = `StudentRegistrationForm`
- OldStudentRegistrationFormScreen = `OldStudentRegistrationFormScreen`
- ClassFeeForm = `ClassFeeForm`
- PercentageUnpaidFee = `PercentageUnpaidFee`
- MonthOrDateFeeHistory = `MonthOrDateFeeHistory`
- StudentFeeHistory = `StudentFeeHistory`
- StudentDetails = `StudentDetails`
- Invoice = `Invoice`
- Payment = `Payment`
- SplashScreen = `SplashScreen`
- PrincipalDashboard = `PrincipalDashboard`
- PrincipalStudents = `PrincipalStudents`
- PrincipalTeachers = `PrincipalTeachers`
- PrincipalParents = `PrincipalParents`
- PrincipalClasses = `PrincipalClasses`
- PrincipalClassStudents = `PrincipalClassStudents`
- PrincipalFinance = `PrincipalFinance`
- PrincipalAcademics = `PrincipalAcademics`
- EditStudent = `EditStudent`
- StudentRegistration = `StudentRegistration`
- PlatformSchools = `PlatformSchools`
- PlatformAdminDashboard = `PlatformAdminDashboard`
- PlatformAdminCreateSchool = `PlatformAdminCreateSchool`
- AdminDashboard = `AdminDashboard`
- TeacherDashboard = `TeacherDashboard`
- ParentDashboard = `ParentDashboard`
- PlatformAdminCreatePrincipal = `PlatformAdminCreatePrincipal`
- PlatformAdminSchoolDetails = `PlatformAdminSchoolDetails`
- PrincipalCreateTeacher = `PrincipalCreateTeacher`
- PrincipalTeacherDetails = `PrincipalTeacherDetails`
- ParentChildDetails = `ParentChildDetails`
- PrincipalParentDetails = `PrincipalParentDetails`
- PrincipalCreateAdmin = `PrincipalCreateAdmin`
- Principaladmin = `Principaladmin`
- PrincipalAdminDetails = `PrincipalAdminDetails`
- PrincipalFeeCollection = `PrincipalFeeCollection`
- PrincipalPendingDues = `PrincipalPendingDues`
- PrincipalDefaulterStudents = `PrincipalDefaulterStudents`
- PrincipalAttendanceDashboard = `PrincipalAttendanceDashboard`
- PrincipalClassDetails = `PrincipalClassDetails`
- PrincipalAcademicYearManagement = `PrincipalAcademicYearManagement`
- ClassManagement = `ClassManagement`
- PrincipalClassTeachers = `PrincipalClassTeachers`
- PromotionDemotion = `PromotionDemotion`
- Students = `PrincipalStudents`
- Teachers = `PrincipalTeachers`
- Parents = `PrincipalParents`
- Classes = `PrincipalClasses`
- ClassStudents = `PrincipalClassStudents`
- ClassDetails = `PrincipalClassDetails`
- ClassTeachers = `PrincipalClassTeachers`
- ClassConfiguration = `ClassManagement`
- AcademicYears = `PrincipalAcademicYearManagement`
- Academics = `PrincipalAcademics`
- Finance = `PrincipalFinance`
- FeeCollection = `PrincipalFeeCollection`
- PendingDues = `PrincipalPendingDues`
- Defaulters = `PrincipalDefaulterStudents`
- Attendance = `PrincipalAttendanceDashboard`
- CreateTeacher = `PrincipalCreateTeacher`
- RegisterStudent = `RegisterStudent`
- TeacherTimetable = `TeacherTimetable`
- TeacherProfile = `TeacherProfile`
- TeacherMyClasses = `TeacherMyClasses`
- TeacherMyStudents = `TeacherMyStudents`
- TeacherClassDetails = `TeacherClassDetails`
- TeacherSectionDetails = `TeacherSectionDetails`
- TeacherSectionStudents = `TeacherSectionStudents`
- TeacherSectionAttendance = `TeacherSectionAttendance`
- TeacherStudentAttendanceHistory = `TeacherStudentAttendanceHistory`
- TeacherMarksEntry = `TeacherMarksEntry`
- TeacherMyAttendance = `TeacherMyAttendance`
- TeacherLeave = `TeacherLeave`
- TeacherAttendance = `TeacherAttendance`
- TeacherReports = `TeacherReports`
- SectionManagement = `SectionManagement`
- BulkImport = `BulkImport`
- AdminStudentManagement = `AdminStudentManagement`
- PrincipalTeacherSubjectMapping = `PrincipalTeacherSubjectMapping`

Routes referenced by the application or legacy navigation registry:

- AdminAttendanceCalendar (App.tsx)
- AdminCommunication (App.tsx)
- AdminDashboard (App.tsx)
- AdminFeatureMenu (App.tsx)
- AdminFinanceManagement (App.tsx)
- AdminLeaveApprovals (App.tsx)
- AdminList (App.tsx)
- AdminProfileScreen (App.tsx)
- AdminReports (App.tsx)
- AdminSchoolSettings (App.tsx)
- AdminStaffManagement (App.tsx)
- AdminStudentDetails (App.tsx)
- AdminStudentEdit (App.tsx)
- AdminStudentManagement (App.tsx)
- AdminStudentRegistration (App.tsx)
- AdminTeacherAttendance (App.tsx)
- BulkImport (App.tsx)
- ClassManagement (App.tsx)
- CouponList (navigation/screens.ts)
- CreateCoupon (navigation/screens.ts)
- EditStudent (App.tsx)
- Home (App.tsx)
- Home (navigation/screens.ts)
- ImportExport (App.tsx)
- Invoice (App.tsx)
- Invoice (navigation/screens.ts)
- Login (App.tsx)
- Login (navigation/screens.ts)
- MonthOrDateFeeHistory (navigation/screens.ts)
- OldStudentRegistrationFormScreen (App.tsx)
- OldStudentRegistrationFormScreen (navigation/screens.ts)
- ParentChildDetails (App.tsx)
- ParentDashboard (App.tsx)
- ParentResults (App.tsx)
- Payment (navigation/screens.ts)
- PercentageUnpaidFee (navigation/screens.ts)
- PlatformAdminCreatePrincipal (App.tsx)
- PlatformAdminCreateSchool (App.tsx)
- PlatformAdminDashboard (App.tsx)
- PlatformAdminSchoolDetails (App.tsx)
- PlatformSchools (App.tsx)
- PrincipalAcademicYearManagement (App.tsx)
- PrincipalAcademics (App.tsx)
- PrincipalAcademics (navigation/screens.ts)
- PrincipalAdminDetails (App.tsx)
- PrincipalAttendanceDashboard (App.tsx)
- PrincipalClassDetails (App.tsx)
- PrincipalClassStudents (App.tsx)
- PrincipalClassStudents (navigation/screens.ts)
- PrincipalClassTeachers (App.tsx)
- PrincipalClasses (App.tsx)
- PrincipalClasses (navigation/screens.ts)
- PrincipalCreateAdmin (App.tsx)
- PrincipalCreateTeacher (App.tsx)
- PrincipalDashboard (App.tsx)
- PrincipalDashboard (navigation/screens.ts)
- PrincipalDefaulterStudents (App.tsx)
- PrincipalExamSetup (App.tsx)
- PrincipalExamSubjects (App.tsx)
- PrincipalExamTimetable (App.tsx)
- PrincipalFeeCollection (App.tsx)
- PrincipalFinance (App.tsx)
- PrincipalFinance (navigation/screens.ts)
- PrincipalParentDetails (App.tsx)
- PrincipalParents (App.tsx)
- PrincipalParents (navigation/screens.ts)
- PrincipalPendingDues (App.tsx)
- PrincipalReportCardAnalytics (App.tsx)
- PrincipalReportCards (App.tsx)
- PrincipalResults (App.tsx)
- PrincipalStudentPerformanceTrends (App.tsx)
- PrincipalStudents (App.tsx)
- PrincipalStudents (navigation/screens.ts)
- PrincipalSubjectManagement (App.tsx)
- PrincipalTeacherDetails (App.tsx)
- PrincipalTeacherSubjectMapping (App.tsx)
- PrincipalTeachers (App.tsx)
- PrincipalTeachers (navigation/screens.ts)
- PrincipalTimetableManagement (App.tsx)
- ProfileScreen (App.tsx)
- PromotionDemotion (App.tsx)
- SectionManagement (App.tsx)
- Signup (navigation/screens.ts)
- SplashScreen (App.tsx)
- SplashScreen (navigation/screens.ts)
- StudentDetails (App.tsx)
- StudentDetails (navigation/screens.ts)
- StudentFeeHistory (navigation/screens.ts)
- StudentRegistrationForm (App.tsx)
- StudentRegistrationForm (navigation/screens.ts)
- TeacherAttendance (App.tsx)
- TeacherDashboard (App.tsx)
- TeacherLeave (App.tsx)
- TeacherMarksEntry (App.tsx)
- TeacherMyAttendance (App.tsx)
- TeacherMyClasses (App.tsx)
- TeacherMyStudents (App.tsx)
- TeacherProfile (App.tsx)
- TeacherReports (App.tsx)
- TeacherResults (App.tsx)
- TeacherSectionAttendance (App.tsx)
- TeacherSectionDetails (App.tsx)
- TeacherSectionStudents (App.tsx)
- TeacherStudentAttendanceHistory (App.tsx)
- TeacherTimetable (App.tsx)

The application currently has more than one route surface. When adding a screen, update the enum/type in `types/screenTypes.ts`, register it in `App.tsx` when it is a stack route, and update role/module metadata where it should appear in shared navigation. `navigation/screens.ts` is also maintained for the legacy/root screen registry.

### Navigation implementation details

- `App.tsx` owns the live native stack, starts at `SplashScreen`, and updates the active route used by `ModuleNavigationBar` on navigation state changes.
- `types/screenTypes.ts` is the canonical route-name and route-parameter contract. A route can exist in the enum without being reachable if it is not registered in the live stack.
- `navigation/modules.ts` groups common principal/admin destinations into Students, Classes, Finance, Academics, and People modules.
- `navigation/screens.ts` is a legacy/root registry and must be kept synchronized for routes that use it.
- Route aliases such as `Students` → `PrincipalStudents` allow shared module metadata to target role-specific screens without duplicating module definitions.
- Parameter-bearing routes form the data hand-off between screens. The most important identifiers are `academicYearId`, `schoolId`, `classId`, `sectionId`, `studentId`, `admissionNo`, `teacher`, `parent`, and `child`.

## 5. Screen inventory

| Source file | Area | Exported symbols |
|---|---|---|
| `screens/admin/admin.styles.ts` | admin | — |
| `screens/admin/AdminAttendanceCalendar.tsx` | admin | AdminAttendanceCalendar |
| `screens/admin/AdminCommunication.tsx` | admin | AdminCommunication |
| `screens/admin/AdminDashboard.tsx` | admin | — |
| `screens/admin/AdminFeatureCard.tsx` | admin | AdminFeatureCard |
| `screens/admin/AdminFeatureMenuScreen.tsx` | admin | AdminFeatureMenu |
| `screens/admin/AdminFinanceManagement.tsx` | admin | AdminFinanceManagement |
| `screens/admin/AdminLeaveApprovals.tsx` | admin | AdminLeaveApprovals |
| `screens/admin/AdminModulePlaceholder.tsx` | admin | AdminModulePlaceholder |
| `screens/admin/AdminReports.tsx` | admin | AdminReports |
| `screens/admin/AdminSchoolSettings.tsx` | admin | AdminSchoolSettings |
| `screens/admin/AdminStaffManagement.tsx` | admin | AdminStaffManagement |
| `screens/admin/AdminStudentDetails.tsx` | admin | AdminStudentDetails |
| `screens/admin/AdminStudentEdit.tsx` | admin | AdminStudentEdit |
| `screens/admin/AdminStudentManagement.tsx` | admin | AdminStudentManagement |
| `screens/admin/AdminStudentRegistration.tsx` | admin | AdminStudentRegistration |
| `screens/admin/AdminTeacherAttendance.tsx` | admin | — |
| `screens/admin/BulkImportScreen.tsx` | admin | BulkImportScreen |
| `screens/admin/DashboardModuleCard.tsx` | admin | DashboardModuleCard |
| `screens/CouponListScreen.tsx` | CouponListScreen.tsx | — |
| `screens/CreateCouponScreen.tsx` | CreateCouponScreen.tsx | — |
| `screens/EditStudentScreen.tsx` | EditStudentScreen.tsx | — |
| `screens/HomeScreen.tsx` | HomeScreen.tsx | — |
| `screens/index.ts` | index.ts | — |
| `screens/Invoice.tsx` | Invoice.tsx | — |
| `screens/LoginScreen.tsx` | LoginScreen.tsx | — |
| `screens/OldStudentRegistrationFormScreen.tsx` | OldStudentRegistrationFormScreen.tsx | — |
| `screens/parent/ParentChildDetailsScreen.tsx` | parent | — |
| `screens/parent/ParentDashboard.tsx` | parent | — |
| `screens/parent/ParentResultsScreen.tsx` | parent | ParentResultsScreen |
| `screens/platform/AdminProfileScreen.tsx` | platform | — |
| `screens/platform/CreatePrincipalScreen.tsx` | platform | — |
| `screens/platform/CreateSchoolScreen.styles.ts` | platform | — |
| `screens/platform/CreateSchoolScreen.tsx` | platform | — |
| `screens/platform/PlatformAdminDashboard.tsx` | platform | — |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | platform | — |
| `screens/platform/PlatformSchoolsScreen.tsx` | platform | — |
| `screens/principal/AcademicYearManagementScreen.tsx` | principal | — |
| `screens/principal/AdminDetailsScreen.tsx` | principal | — |
| `screens/principal/BulkImportExportScreen.tsx` | principal | BulkImportExportScreen |
| `screens/principal/ClassDetailsScreen.tsx` | principal | — |
| `screens/principal/ClassManagementScreen.tsx` | principal | — |
| `screens/principal/ExamSetupScreen.tsx` | principal | ExamSetupScreen |
| `screens/principal/ExamSubjectsScreen.tsx` | principal | ExamSubjectsScreen |
| `screens/principal/ExamTimetableScreen.tsx` | principal | ExamTimetableScreen |
| `screens/principal/PrincipalAcademicsScreen.tsx` | principal | — |
| `screens/principal/PrincipalAdminsScreen.tsx` | principal | — |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassesScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | principal | — |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | principal | — |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | principal | — |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | principal | — |
| `screens/principal/PrincipalDashboard.tsx` | principal | — |
| `screens/principal/PrincipalDefaultersScreen.tsx` | principal | — |
| `screens/principal/PrincipalFinanceScreen.tsx` | principal | — |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | principal | — |
| `screens/principal/PrincipalParentsScreen.tsx` | principal | — |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | principal | — |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | principal | PrincipalReportCardAnalyticsScreen |
| `screens/principal/PrincipalReportCardsScreen.tsx` | principal | PrincipalReportCardsScreen |
| `screens/principal/PrincipalResultsScreen.tsx` | principal | PrincipalResultsScreen |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | principal | PrincipalStudentPerformanceTrendsScreen |
| `screens/principal/PrincipalStudentsScreen.tsx` | principal | — |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | principal | PrincipalSubjectManagementScreen |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | principal | — |
| `screens/principal/PrincipalTeachersScreen.tsx` | principal | — |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | principal | — |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | principal | PrincipalTimetableManagementScreen |
| `screens/ProfileScreen.tsx` | ProfileScreen.tsx | — |
| `screens/PromotionDemotion.tsx` | PromotionDemotion.tsx | PromotionDemotion |
| `screens/SectionManagementScreen.tsx` | SectionManagementScreen.tsx | — |
| `screens/SplashScreen.tsx` | SplashScreen.tsx | — |
| `screens/StudentDetails.tsx` | StudentDetails.tsx | — |
| `screens/StudentFeeHistory.tsx` | StudentFeeHistory.tsx | — |
| `screens/StudentRegistration.tsx` | StudentRegistration.tsx | — |
| `screens/StudentRegistrationFormScreen.tsx` | StudentRegistrationFormScreen.tsx | — |
| `screens/teacher/StudentAttendanceScreen.tsx` | teacher | — |
| `screens/teacher/TeacherAttendanceScreen.tsx` | teacher | — |
| `screens/teacher/TeacherDashboard.tsx` | teacher | — |
| `screens/teacher/TeacherLeaveScreen.tsx` | teacher | — |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | teacher | — |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | teacher | — |
| `screens/teacher/TeacherMyClassesScreen.tsx` | teacher | — |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | teacher | — |
| `screens/teacher/TeacherProfileScreen.tsx` | teacher | — |
| `screens/teacher/TeacherReportCardsScreen.tsx` | teacher | TeacherReportCardsScreen |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | teacher | — |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | teacher | — |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | teacher | — |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | teacher | TeacherStudentAttendanceHistoryScreen |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | teacher | TeacherStudentPerformanceTrendsScreen |
| `screens/teacher/TeacherTimetableScreen.tsx` | teacher | — |
| `screens/ThermalPrinter.native.ts` | ThermalPrinter.native.ts | — |
| `screens/ThermalPrinter.tsx` | ThermalPrinter.tsx | — |
| `screens/ThermalPrinter.web.ts` | ThermalPrinter.web.ts | Printer, usePrintersDiscovery |

## 6. Service inventory and API relationships

Services are the boundary between screens and the backend. Keep endpoint construction, request parameters, response types, and error normalization in this layer. Avoid adding direct Axios calls inside screens.

| Service file | Exports | Detected API calls |
|---|---|---:|
| `services/academicYearServices.ts` | academicYearServices | — |
| `services/adminAttendanceLeaveServices.ts` | adminAttendanceLeaveServices | 6 |
| `services/adminServices.ts` | adminServices | — |
| `services/attendanceServices.ts` | attendanceServices | — |
| `services/authServices.ts` | userServices | 4 |
| `services/bulkImportExportServices.ts` | getBulkMetadata, validateBulkImport, commitBulkImport, downloadBulkExport, createIndividualStaff, getExportFilterOptions | 6 |
| `services/bulkImportServices.ts` | bulkImportServices | 2 |
| `services/classServices.ts` | classServices | — |
| `services/client.ts` | api | — |
| `services/confirmBridge.ts` | registerConfirmAlert, showGlobalAlert | — |
| `services/couponServices.ts` | couponServices | — |
| `services/financeServices.ts` | financeServices | 1 |
| `services/index.ts` | — | — |
| `services/parentResultsServices.ts` | parentResultsServices | 2 |
| `services/parentServices.ts` | parentServices | — |
| `services/performanceTrendExports.ts` | — | — |
| `services/platformAdminServices.ts` | platformAdminServices | 18 |
| `services/principalExamServices.ts` | principalExamServices | 6 |
| `services/principalExamSubjectServices.ts` | principalExamSubjectServices | 5 |
| `services/principalExamTimetableServices.ts` | principalExamTimetableServices | 5 |
| `services/principalReportCardAnalyticsServices.ts` | principalReportCardAnalyticsServices | 2 |
| `services/principalReportCardServices.ts` | principalReportCardServices | 3 |
| `services/principalResultsServices.ts` | principalResultsServices | 3 |
| `services/principalServices.ts` | getStudents, principalServices | 11 |
| `services/principalStudentPerformanceTrendServices.ts` | principalStudentPerformanceTrendServices | 2 |
| `services/principalSubjectServices.ts` | principalSubjectServices | 5 |
| `services/principalTimetableServices.ts` | getTimetableOptions, getTimetable, createEntry, updateEntry, deleteEntry, | 5 |
| `services/reportServices.ts` | reportServices | 1 |
| `services/sectionServices.ts` | sectionServices | — |
| `services/sessionBridge.ts` | registerSessionExpiredHandler, handleSessionExpired | — |
| `services/studentServices.ts` | studentServices | 2 |
| `services/teacherReportCardServices.ts` | teacherReportCardServices | 2 |
| `services/teacherServices.ts` | teacherServices | 17 |
| `services/teacherStudentPerformanceTrendServices.ts` | teacherStudentPerformanceTrendServices | 2 |
| `services/teacherSubjectMappingServices.ts` | teacherSubjectMappingServices | 6 |
| `services/txnServices.ts` | txnServices | — |
| `services/userServices.ts` | — | — |

### Detected endpoint catalogue

- GET `/admin/getteachers` — `services/adminAttendanceLeaveServices.ts`
- GET `/admin/teachers` — `services/adminAttendanceLeaveServices.ts`
- GET `/admin/teacher-attendance` — `services/adminAttendanceLeaveServices.ts`
- POST `/admin/teacher-attendance/bulk` — `services/adminAttendanceLeaveServices.ts`
- GET `/admin/leave-requests` — `services/adminAttendanceLeaveServices.ts`
- PATCH `/admin/leave-requests/${payload.leaveId}/decision` — `services/adminAttendanceLeaveServices.ts`
- PATCH `/auth/teacher/${userId}/status` — `services/authServices.ts`
- GET `/users/profile` — `services/authServices.ts`
- GET `/users/platformAdminProfile` — `services/authServices.ts`
- PATCH `/principal/profile` — `services/authServices.ts`
- GET `/bulk-data/metadata` — `services/bulkImportExportServices.ts`
- POST `/bulk-data/import/${moduleKey}/validate` — `services/bulkImportExportServices.ts`
- POST `/bulk-data/import/commit` — `services/bulkImportExportServices.ts`
- GET `/bulk-data/export/${moduleKey}` — `services/bulkImportExportServices.ts`
- POST `/bulk-data/staff/individual` — `services/bulkImportExportServices.ts`
- GET `/bulk-data/export/${moduleKey}/filter-options` — `services/bulkImportExportServices.ts`
- GET `/admin/bulk/${module}/template` — `services/bulkImportServices.ts`
- POST `/admin/bulk/${module}/commit` — `services/bulkImportServices.ts`
- POST `/student/get` — `services/financeServices.ts`
- GET `/parent/results/children` — `services/parentResultsServices.ts`
- GET `/parent/results` — `services/parentResultsServices.ts`
- GET `/platform/dashboard/` — `services/platformAdminServices.ts`
- GET `/platform/schools` — `services/platformAdminServices.ts`
- GET `/platform/schools/${schoolId}` — `services/platformAdminServices.ts`
- POST `/platform/schools` — `services/platformAdminServices.ts`
- POST `/platform/schools/${schoolId}/principal` — `services/platformAdminServices.ts`
- PATCH `/platform/schools/${schoolId}/principal` — `services/platformAdminServices.ts`
- DELETE `/platform/schools/${schoolId}/principal` — `services/platformAdminServices.ts`
- PATCH `/platform/schools/${schoolId}/status` — `services/platformAdminServices.ts`
- GET `/platform/schools/${schoolId}/academic-years/${academicYearId}/deletion-preview` — `services/platformAdminServices.ts`
- POST `/platform/schools/${schoolId}/exports/full` — `services/platformAdminServices.ts`
- POST `/platform/schools/${schoolId}/exports/academic-year/${academicYearId}` — `services/platformAdminServices.ts`
- GET `/platform/exports/${exportId}` — `services/platformAdminServices.ts`
- GET `/platform/schools/${schoolId}/data-operations` — `services/platformAdminServices.ts`
- POST `/platform/schools/${schoolId}/archive` — `services/platformAdminServices.ts`
- POST `/platform/schools/${schoolId}/restore` — `services/platformAdminServices.ts`
- GET `/users/profile` — `services/platformAdminServices.ts`
- DELETE `/platform/schools/${schoolId}/academic-years/${academicYearId}` — `services/platformAdminServices.ts`
- DELETE `/platform/schools/${schoolId}` — `services/platformAdminServices.ts`
- GET `/principal-exams/options` — `services/principalExamServices.ts`
- GET `/principal-exams` — `services/principalExamServices.ts`
- POST `/principal-exams` — `services/principalExamServices.ts`
- PUT `/principal-exams/${encodeURIComponent(examId)}` — `services/principalExamServices.ts`
- PATCH `/principal-exams/${encodeURIComponent(examId)}/publish` — `services/principalExamServices.ts`
- DELETE `/principal-exams/${encodeURIComponent(examId)}` — `services/principalExamServices.ts`
- GET `/principal-exam-subjects/options` — `services/principalExamSubjectServices.ts`
- GET `/principal-exam-subjects` — `services/principalExamSubjectServices.ts`
- POST `/principal-exam-subjects` — `services/principalExamSubjectServices.ts`
- PUT `/principal-exam-subjects/${encodeURIComponent(id)}` — `services/principalExamSubjectServices.ts`
- DELETE `/principal-exam-subjects/${encodeURIComponent(id)}` — `services/principalExamSubjectServices.ts`
- GET `/principal-exam-timetable/options` — `services/principalExamTimetableServices.ts`
- GET `/principal-exam-timetable` — `services/principalExamTimetableServices.ts`
- POST `/principal-exam-timetable` — `services/principalExamTimetableServices.ts`
- PUT `/principal-exam-timetable/${encodeURIComponent(id)}` — `services/principalExamTimetableServices.ts`
- DELETE `/principal-exam-timetable/${encodeURIComponent(id)}` — `services/principalExamTimetableServices.ts`
- GET `/principal-report-card-analytics/options` — `services/principalReportCardAnalyticsServices.ts`
- GET `/principal-report-card-analytics` — `services/principalReportCardAnalyticsServices.ts`
- GET `/principal-report-cards/options` — `services/principalReportCardServices.ts`
- GET `/principal-report-cards/preview` — `services/principalReportCardServices.ts`
- PATCH `/principal-report-cards/${encodeURIComponent(examId)}/publish` — `services/principalReportCardServices.ts`
- GET `/principal-results` — `services/principalResultsServices.ts`
- GET `/principal-results/${encodeURIComponent(examId)}` — `services/principalResultsServices.ts`
- PATCH `/principal-results/${encodeURIComponent(examId)}/publish` — `services/principalResultsServices.ts`
- GET `/principal/teachers` — `services/principalServices.ts`
- GET `/principal/parents` — `services/principalServices.ts`
- POST `/auth/teacher` — `services/principalServices.ts`
- PATCH `/auth/parent/${userId}/status` — `services/principalServices.ts`
- POST `/auth/admin` — `services/principalServices.ts`
- GET `/auth/admins` — `services/principalServices.ts`
- PATCH `/auth/admin/${userId}/status` — `services/principalServices.ts`
- GET `/students/getAll` — `services/principalServices.ts`
- GET `/class/getAll` — `services/principalServices.ts`
- GET `/principal/profile` — `services/principalServices.ts`
- PATCH `/principal/profile` — `services/principalServices.ts`
- GET `/principal-student-performance-trends/options` — `services/principalStudentPerformanceTrendServices.ts`
- GET `/principal-student-performance-trends` — `services/principalStudentPerformanceTrendServices.ts`
- GET `/subjects/classes` — `services/principalSubjectServices.ts`
- GET `/subjects` — `services/principalSubjectServices.ts`
- POST `/subjects` — `services/principalSubjectServices.ts`
- PUT `/subjects/${encodeURIComponent(subjectId)}` — `services/principalSubjectServices.ts`
- DELETE `/subjects/${encodeURIComponent(subjectId)}` — `services/principalSubjectServices.ts`
- GET `/principal-timetable/options` — `services/principalTimetableServices.ts`
- GET `/principal-timetable` — `services/principalTimetableServices.ts`
- POST `/principal-timetable` — `services/principalTimetableServices.ts`
- PUT `/principal-timetable/${encodeURIComponent(timetableId)}` — `services/principalTimetableServices.ts`
- DELETE `/principal-timetable/${encodeURIComponent(timetableId)}` — `services/principalTimetableServices.ts`
- GET `${endpoints.GET_PENDING_DUES}?${params.toString()}` — `services/reportServices.ts`
- GET `/academic-year/promotion/students` — `services/studentServices.ts`
- POST `/academic-year/promotion/students/bulk` — `services/studentServices.ts`
- GET `/teacher-report-cards/options` — `services/teacherReportCardServices.ts`
- GET `/teacher-report-cards/preview` — `services/teacherReportCardServices.ts`
- GET `/attendance/student/my-section-attendance` — `services/teacherServices.ts`
- POST `/attendance/student/my-section-attendance` — `services/teacherServices.ts`
- GET `/attendance/student/my-section-students` — `services/teacherServices.ts`
- GET `/attendance/student/my-student-attendance-history` — `services/teacherServices.ts`
- GET `/attendance/student/my-students` — `services/teacherServices.ts`
- GET `/marks/teacher/options` — `services/teacherServices.ts`
- GET `/marks/teacher/entry` — `services/teacherServices.ts`
- POST `/marks/teacher/entry` — `services/teacherServices.ts`
- GET `/teacher-attendance/my-attendance` — `services/teacherServices.ts`
- GET `/teacher-attendance/my-attendance/today` — `services/teacherServices.ts`
- GET `/teacher-leave/my-leaves` — `services/teacherServices.ts`
- POST `/teacher-leave` — `services/teacherServices.ts`
- DELETE `/teacher-leave/${id}` — `services/teacherServices.ts`
- GET `/teacher/profile` — `services/teacherServices.ts`
- PATCH `/teacher/profile` — `services/teacherServices.ts`
- GET `/teacher-timetable/my-timetable` — `services/teacherServices.ts`
- GET `/teacher-attendance/my-sections` — `services/teacherServices.ts`
- GET `/teacher-student-performance-trends/options` — `services/teacherStudentPerformanceTrendServices.ts`
- GET `/teacher-student-performance-trends` — `services/teacherStudentPerformanceTrendServices.ts`
- GET `/teacher-subject/teachers` — `services/teacherSubjectMappingServices.ts`
- GET `/academic-year` — `services/teacherSubjectMappingServices.ts`
- GET `/teacher-subject/options` — `services/teacherSubjectMappingServices.ts`
- GET `/teacher-subject` — `services/teacherSubjectMappingServices.ts`
- POST `/teacher-subject` — `services/teacherSubjectMappingServices.ts`
- DELETE `/teacher-subject/${encodeURIComponent(mappingId)}` — `services/teacherSubjectMappingServices.ts`

The endpoint list is regex-derived and is intended as an inventory, not a replacement for backend API contracts. Dynamic template paths are shown as source templates.

### Service ownership by feature

- **Authentication and profiles:** `authServices.ts`, `client.ts`, `sessionBridge.ts`; consumed by login, home routing, profile, and role administration screens.
- **School structure:** `academicYearServices.ts`, `classServices.ts`, `sectionServices.ts`; consumed by academic-year, class, section, student, teacher-assignment, and timetable screens.
- **Students and families:** `studentServices.ts`, `parentServices.ts`, `parentResultsServices.ts`; consumed by registration, student management, details/edit, promotion, parent dashboard, and parent results.
- **Finance and reporting:** `txnServices.ts`, `financeServices.ts`, `reportServices.ts`, `couponServices.ts`; consumed by fee collection, invoices, transactions, dues, defaulters, fee history, and coupon screens.
- **Attendance and leave:** `attendanceServices.ts`, `teacherServices.ts`, `adminAttendanceLeaveServices.ts`; consumed by principal, teacher, and admin attendance/leave screens.
- **Principal academics:** `principalSubjectServices.ts`, `principalExamServices.ts`, `principalExamSubjectServices.ts`, `principalExamTimetableServices.ts`, `principalResultsServices.ts`, `principalReportCardServices.ts`, `principalReportCardAnalyticsServices.ts`, `principalStudentPerformanceTrendServices.ts`; consumed by the principal academic, exam, results, reporting, and analytics screens.
- **Teacher academics:** `teacherReportCardServices.ts`, `teacherStudentPerformanceTrendServices.ts`, `teacherSubjectMappingServices.ts`, and teacher methods in `teacherServices.ts`; consumed by teacher marks, mappings, report cards, timetable, results, and trends.
- **Administration and platform:** `adminServices.ts`, `platformAdminServices.ts`, `bulkImportServices.ts`, `bulkImportExportServices.ts`; consumed by admin dashboards, school administration, platform school management, and bulk workflows.
- **Local presentation/export:** `performanceTrendExports.ts`, `confirmBridge.ts`; these do not own backend data and support export/confirmation behavior for multiple screens.

## 7. Screen-to-service and internal relationships

The following table is generated from imports and source usage. It is the most useful starting point for tracing a feature from a screen to its API boundary. Route names listed in the third column are routes referenced by that screen, including destination routes.

| Screen | Imported service modules | Referenced routes | Detected state/data behavior |
|---|---|---|---|
| `screens/admin/admin.styles.ts` | — | — | local UI/state only |
| `screens/admin/AdminAttendanceCalendar.tsx` | — | — | local UI/state only |
| `screens/admin/AdminCommunication.tsx` | — | — | local UI/state only |
| `screens/admin/AdminDashboard.tsx` | `services/adminServices` | `StudentRegistrationForm`, `AdminTeacherAttendance`, `AdminLeaveApprovals`, `SectionManagement`, `BulkImport` | local UI/state only |
| `screens/admin/AdminFeatureCard.tsx` | — | — | local UI/state only |
| `screens/admin/AdminFeatureMenuScreen.tsx` | — | `AdminFeatureMenu` | local UI/state only |
| `screens/admin/AdminFinanceManagement.tsx` | — | — | local UI/state only |
| `screens/admin/AdminLeaveApprovals.tsx` | `services/adminAttendanceLeaveServices` | — | uses confirmation/alert bridge |
| `screens/admin/AdminModulePlaceholder.tsx` | — | — | local UI/state only |
| `screens/admin/AdminReports.tsx` | — | — | local UI/state only |
| `screens/admin/AdminSchoolSettings.tsx` | — | — | local UI/state only |
| `screens/admin/AdminStaffManagement.tsx` | — | — | local UI/state only |
| `screens/admin/AdminStudentDetails.tsx` | `services/studentServices` | `AdminStudentDetails` | local UI/state only |
| `screens/admin/AdminStudentEdit.tsx` | `services/studentServices` | `AdminStudentEdit` | uses confirmation/alert bridge |
| `screens/admin/AdminStudentManagement.tsx` | `services/studentServices` | `AdminStudentManagement`, `AdminStudentDetails`, `AdminStudentEdit`, `AdminStudentRegistration` | uses confirmation/alert bridge |
| `screens/admin/AdminStudentRegistration.tsx` | `services/studentServices` | `AdminStudentRegistration` | uses confirmation/alert bridge |
| `screens/admin/AdminTeacherAttendance.tsx` | `../services` | — | writes server data (useMutation) |
| `screens/admin/BulkImportScreen.tsx` | `services/bulkImportServices` | — | uses confirmation/alert bridge |
| `screens/admin/DashboardModuleCard.tsx` | — | — | local UI/state only |
| `screens/CouponListScreen.tsx` | `services`, `services/studentServices` | `StudentDetails` | reads server data (useQuery) |
| `screens/CreateCouponScreen.tsx` | `services` | `CouponList` | local UI/state only |
| `screens/EditStudentScreen.tsx` | `services/studentServices` | `EditStudent`, `StudentDetails`, `Login`, `PrincipalDashboard` | reads server data (useQuery); uses authenticated user store; uses confirmation/alert bridge |
| `screens/HomeScreen.tsx` | — | `Home`, `PlatformAdminDashboard`, `PrincipalDashboard`, `AdminDashboard`, `TeacherDashboard`, `ParentDashboard` | uses authenticated user store |
| `screens/index.ts` | — | — | local UI/state only |
| `screens/Invoice.tsx` | — | `Invoice` | local UI/state only |
| `screens/LoginScreen.tsx` | `services` | `Login`, `Home` | writes server data (useMutation); uses authenticated user store; uses confirmation/alert bridge |
| `screens/OldStudentRegistrationFormScreen.tsx` | `services/studentServices` | `EditStudent` | uses confirmation/alert bridge |
| `screens/parent/ParentChildDetailsScreen.tsx` | — | `ParentResults` | local UI/state only |
| `screens/parent/ParentDashboard.tsx` | `services/parentServices` | `ParentChildDetails` | reads server data (useQuery) |
| `screens/parent/ParentResultsScreen.tsx` | `services/parentResultsServices` | — | uses confirmation/alert bridge |
| `screens/platform/AdminProfileScreen.tsx` | `services/authServices` | — | uses confirmation/alert bridge |
| `screens/platform/CreatePrincipalScreen.tsx` | `services/platformAdminServices` | `PlatformAdminCreatePrincipal`, `PlatformAdminDashboard` | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/platform/CreateSchoolScreen.styles.ts` | — | — | local UI/state only |
| `screens/platform/CreateSchoolScreen.tsx` | `services/platformAdminServices` | `PlatformAdminCreatePrincipal`, `PlatformAdminDashboard` | uses confirmation/alert bridge |
| `screens/platform/PlatformAdminDashboard.tsx` | `services/platformAdminServices` | `PlatformAdminDashboard`, `PlatformAdminCreateSchool`, `PlatformSchools`, `AdminProfileScreen`, `Login`, `PlatformAdminSchoolDetails` | reads server data (useQuery); uses authenticated user store; uses confirmation/alert bridge |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `services/platformAdminServices` | `PlatformAdminSchoolDetails`, `PlatformAdminCreatePrincipal` | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/platform/PlatformSchoolsScreen.tsx` | `services/platformAdminServices` | `PlatformSchools`, `PlatformAdminSchoolDetails` | reads server data (useQuery) |
| `screens/principal/AcademicYearManagementScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/AdminDetailsScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/BulkImportExportScreen.tsx` | `services/bulkImportExportServices` | — | local UI/state only |
| `screens/principal/ClassDetailsScreen.tsx` | `services/classServices`, `services/sectionServices` | `Login`, `PrincipalClassStudents` | reads server data (useQuery); writes server data (useMutation); uses authenticated user store |
| `screens/principal/ClassManagementScreen.tsx` | `services/classServices`, `services/academicYearServices` | — | uses confirmation/alert bridge |
| `screens/principal/ExamSetupScreen.tsx` | `services/principalExamServices` | — | uses confirmation/alert bridge |
| `screens/principal/ExamSubjectsScreen.tsx` | `services/principalExamSubjectServices`, `services/principalSubjectServices` | — | uses confirmation/alert bridge |
| `screens/principal/ExamTimetableScreen.tsx` | `services/principalExamTimetableServices`, `services/principalSubjectServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `services/academicYearServices` | `Login`, `PrincipalAttendanceDashboard`, `PrincipalDashboard` | uses authenticated user store; uses confirmation/alert bridge |
| `screens/principal/PrincipalAdminsScreen.tsx` | `../services` | `PrincipalAdminDetails`, `PrincipalCreateAdmin` | reads server data (useQuery) |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `../services` | — | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/studentServices`, `services/academicYearServices` | `PrincipalClassDetails`, `PrincipalDashboard` | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/studentServices`, `services/sectionServices` | `StudentDetails`, `Login` | reads server data (useQuery); writes server data (useMutation); uses authenticated user store |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/academicYearServices`, `services/sectionServices` | — | uses authenticated user store; uses confirmation/alert bridge |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `../services` | `PrincipalFeeCollection`, `Invoice` | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `services/principalServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalDashboard.tsx` | `services/principalServices`, `../services` | `Login`, `PrincipalStudents`, `PrincipalTeachers`, `AdminTeacherAttendance`, `AdminLeaveApprovals`, `PrincipalParents`, `ImportExport`, `AdminList`, `PrincipalAcademicYearManagement`, `PrincipalClasses`, `SectionManagement`, `PrincipalClassTeachers`, `PromotionDemotion`, `PrincipalAcademics`, `PrincipalFinance`, `PrincipalFeeCollection` | uses authenticated user store |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `../services` | `StudentDetails` | local UI/state only |
| `screens/principal/PrincipalFinanceScreen.tsx` | `../services` | `PrincipalDashboard`, `PrincipalPendingDues`, `PrincipalDefaulterStudents` | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `services/principalServices` | `PrincipalParentDetails` | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/principal/PrincipalParentsScreen.tsx` | `../services` | `PrincipalParentDetails` | reads server data (useQuery) |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `../services` | `StudentDetails` | local UI/state only |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `services/principalReportCardAnalyticsServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `services/principalReportCardServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalResultsScreen.tsx` | `services/principalResultsServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | `services/principalStudentPerformanceTrendServices`, `services/performanceTrendExports` | — | local UI/state only |
| `screens/principal/PrincipalStudentsScreen.tsx` | `services/principalServices` | `Login`, `PrincipalDashboard`, `StudentRegistrationForm`, `StudentDetails`, `PrincipalFeeCollection` | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | `services/principalSubjectServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `services/authServices` | `PrincipalTeacherDetails` | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/principal/PrincipalTeachersScreen.tsx` | `services/principalServices` | `PrincipalTeacherDetails`, `PrincipalCreateTeacher` | reads server data (useQuery) |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `services/teacherSubjectMappingServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `services/principalTimetableServices` | — | uses confirmation/alert bridge |
| `screens/ProfileScreen.tsx` | `services/authServices` | — | uses confirmation/alert bridge |
| `screens/PromotionDemotion.tsx` | `services/academicYearServices`, `services/studentServices` | — | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/SectionManagementScreen.tsx` | `services/classServices`, `services/academicYearServices`, `services/sectionServices` | `PrincipalClassStudents` | reads server data (useQuery); writes server data (useMutation); uses confirmation/alert bridge |
| `screens/SplashScreen.tsx` | — | `SplashScreen`, `Home`, `Login` | uses authenticated user store |
| `screens/StudentDetails.tsx` | `services`, `services/studentServices` | `StudentDetails`, `EditStudent`, `Login`, `PrincipalDashboard`, `Invoice` | reads server data (useQuery); uses authenticated user store |
| `screens/StudentFeeHistory.tsx` | `services` | — | local UI/state only |
| `screens/StudentRegistration.tsx` | — | `StudentRegistrationForm`, `OldStudentRegistrationFormScreen` | local UI/state only |
| `screens/StudentRegistrationFormScreen.tsx` | `services/studentServices` | `StudentRegistrationForm`, `Login`, `StudentDetails` | reads server data (useQuery); uses authenticated user store; uses confirmation/alert bridge |
| `screens/teacher/StudentAttendanceScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation) |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `services/teacherServices` | `TeacherSectionAttendance` | local UI/state only |
| `screens/teacher/TeacherDashboard.tsx` | `services/teacherServices`, `../services` | `Login`, `TeacherMyClasses`, `TeacherMyStudents`, `TeacherAttendance`, `TeacherMarksEntry`, `TeacherReports`, `TeacherResults`, `TeacherTimetable`, `TeacherMyAttendance`, `TeacherProfile`, `TeacherLeave` | uses authenticated user store |
| `screens/teacher/TeacherLeaveScreen.tsx` | `services/teacherServices` | — | uses confirmation/alert bridge |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `services/teacherServices` | — | uses confirmation/alert bridge |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | `services/teacherServices` | — | local UI/state only |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `services/teacherServices` | `TeacherSectionDetails` | local UI/state only |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | `services/teacherServices` | `TeacherStudentAttendanceHistory` | local UI/state only |
| `screens/teacher/TeacherProfileScreen.tsx` | `services/teacherServices` | — | uses confirmation/alert bridge |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `services/teacherReportCardServices` | — | uses confirmation/alert bridge |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `services/teacherServices` | — | uses confirmation/alert bridge |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `services/teacherServices` | `TeacherSectionDetails`, `TeacherSectionStudents`, `TeacherSectionAttendance` | local UI/state only |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `services/teacherServices` | — | local UI/state only |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | `services/teacherServices` | — | local UI/state only |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | `services/teacherStudentPerformanceTrendServices`, `services/performanceTrendExports` | — | local UI/state only |
| `screens/teacher/TeacherTimetableScreen.tsx` | `services/teacherServices` | — | local UI/state only |
| `screens/ThermalPrinter.native.ts` | — | — | local UI/state only |
| `screens/ThermalPrinter.tsx` | — | — | local UI/state only |
| `screens/ThermalPrinter.web.ts` | — | — | local UI/state only |

### End-to-end role workflows

#### Authentication and session recovery

1. `SplashScreen` waits for Zustand hydration.
2. `LoginScreen` submits credentials through `userServices.signin`.
3. The response populates `useUserStore` with identity, role, access token, refresh token, and school context.
4. `HomeScreen` routes the user to the dashboard for the role: platform administrator, principal, school administrator, teacher, or parent.
5. `services/client.ts` attaches `x-access-token` to requests.
6. On `401 TOKEN_EXPIRED`, one shared refresh request runs through `/auth/refresh`; the original request is retried once.
7. If refresh fails, `sessionBridge` resets the store and navigation returns to Login.

#### Platform administrator workflow

`PlatformAdminDashboard` → `PlatformSchoolsScreen` → `PlatformAdminSchoolDetails` → school status/lifecycle, school export, academic-year operations, principal management, archive/restore/delete. `CreateSchoolScreen` creates a school, then `CreatePrincipalScreen` provisions its principal. `AdminProfileScreen` manages the platform administrator profile.

#### Principal workflow

`PrincipalDashboard` is the hub for people, classes, finance, academics, and administration. Student actions flow through `PrincipalStudentsScreen` → `StudentDetails` → edit, fee collection, invoice, or fee history. Class actions flow through class management → class details → section management → class students/class teachers. Academic setup flows through academic year → subjects → exams → exam subjects → timetable and teacher-subject mapping → results/report cards/analytics/performance trends. Finance flows through fee collection, transactions, pending dues, and defaulter reports.

#### School administrator workflow

`AdminDashboard` → `AdminFeatureMenuScreen` → student management/registration/details/edit, staff management, teacher attendance, leave approvals, finance, communication, reports, school settings, and bulk import. Admin workflows reuse shared student, class, attendance, leave, report, and transaction services.

#### Teacher workflow

`TeacherDashboard` → assigned classes → section details → section students, attendance, and student attendance history. Separate branches cover marks entry, teacher attendance, leave, timetable, report cards/results, and student performance trends. Teacher routes receive section/class/student identifiers so the next screen can load the correct scoped data.

#### Parent workflow

`ParentDashboard` → child selection/details → child-specific results. `ParentResultsScreen` first loads children, then loads results for the selected child through `parentResultsServices`.

### Cross-feature relationships

- **Academic year** scopes classes, sections, promotions, subjects, exams, timetables, teacher mappings, results, report cards, analytics, and performance trends.
- **Class → section → student** is the core hierarchy used by registration, teacher assignment, attendance, exams, marks, reports, and finance.
- **User role → dashboard → module navigation** controls which screens are discoverable.
- **Student identity** (`admissionNo` or `studentId`) links student details, edits, attendance history, fees, invoices, transactions, promotions, and parent results.
- **Exam → subject → marks → publication** links exam setup, exam subjects, marks entry, result publication, report cards, analytics, and trend exports.
- **Bulk import/export** shares module metadata, validation sessions, commit operations, filtering, and file export across administration workflows.

### Route parameter contracts

| Parameter | Used to connect |
|---|---|
| `academicYearId` | academic setup, exams, timetables, results, report cards, analytics, and trends |
| `sectionId`, `classId` | class details, section students, teacher assignment, attendance, and timetable |
| `studentId`, `admissionNo` | student details/edit, attendance history, fees, invoices, and parent results |
| `schoolId` | platform school details, principal creation, school exports, and lifecycle actions |
| `teacher`, `adminId`, `parent`, `child` | principal/platform detail screens and parent child workflows |

## 8. Shared components, hooks, state, and styling

### Components

- `components/AttendanceLeavePrimitives.tsx`: Field, Button, State, styles
- `components/ConfirmProvider.tsx`: AlertType, ConfirmProvider, useConfirm
- `components/icon/icon.tsx`: IconProps
- `components/icon/iconTypes.ts`: IconPackType, IconSize
- `components/ModuleNavigationBar.tsx`: ModuleNavigationBar
- `components/SiblingsForm.tsx`: SiblingFormType
- `components/StudentList.tsx`: Student

### Hooks

- `hooks/usePasswordInput.ts`: usePasswordInput

### Stores

- `store/useUserStore.ts`: StoredUser, LoginResponse, UserStore, useUserStore

### Styles and theme

- `styles/principal.styles.ts`: principalCreateAdminStyles, principalCreateTeacherStyles, principalAdminDetailsStyles, principalParentDetailsStyles, principalTeacherDetailsStyles
- `theme/colors.ts`: Colors
- `theme/commonStyles.ts`: CommonStyles
- `theme/makeStyles.ts`: makeStyles
- `theme/metrics.ts`: Metrics
- `theme/typography.ts`: Typography

## 9. Domain type relationships

The type layer defines the contract used by navigation and feature services:

- `RootStackScreenNames` is the canonical route-name enum and is consumed by navigation, screens, and role-aware links.
- `RootStackParamList` defines route parameters and should be updated whenever a screen receives navigation parameters.
- Entity and API types under `types/` model students, classes, users, transactions, coupons, reports, and authentication responses.
- Service response types should remain close to the service/domain that owns them, then be re-exported through `types/index.ts` when shared.
- Screens should use typed navigation props where available and avoid broad `any` casts for route params.

## 10. Adding a feature or screen

1. Add or update the domain type in `types/`.
2. Add the API methods and response shaping to the relevant service in `services/`.
3. Add a screen under the appropriate role directory.
4. Add its route name and params to `types/screenTypes.ts`.
5. Register the route in `App.tsx` and, if applicable, `navigation/screens.ts`.
6. Add the screen to `navigation/modules.ts` or role navigation metadata if users should discover it from a module.
7. Reuse shared theme, confirmation, query, and error-handling patterns.
8. Run `npm run docs:generate`, `npm run lint`, and `npx tsc --noEmit`.

## 11. Documentation automation

- `npm run docs:generate` scans the source tree and rewrites this file.
- `npm run docs:check` generates a temporary copy and exits non-zero if committed documentation is stale.
- `prestart`, `preweb`, `preandroid`, and `preios` regenerate documentation before the corresponding Expo workflow.
- The generator intentionally does not invent feature descriptions. Add durable business rules and user-facing behavior to this document's maintained sections; structural inventories are refreshed automatically.

## 12. Dependencies

- `@babel/core` ^7.19.3
- `@expo/metro-runtime` ~5.0.5
- `@lottiefiles/dotlottie-react` ^0.13.5
- `@lottiefiles/react-lottie-player` ^3.6.0
- `@react-native-async-storage/async-storage` 2.1.2
- `@react-native-community/datetimepicker` 8.4.1
- `@react-native-picker/picker` 2.11.1
- `@react-navigation/drawer` ^6.4.4
- `@react-navigation/native` ^6.0.12
- `@react-navigation/native-stack` ^6.8.0
- `@tanstack/react-query` ^5.104.2
- `@types/react` ~19.0.10
- `@types/react-native-vector-icons` ^6.4.12
- `@typescript-eslint/eslint-plugin` ^5.36.2
- `apisauce` ^2.1.6
- `axios` ^0.27.2
- `base64-arraybuffer` ^1.0.2
- `dayjs` ^1.11.5
- `eslint` ^8.23.0
- `eslint-config-standard-with-typescript` ^22.0.0
- `eslint-plugin-import` ^2.26.0
- `eslint-plugin-n` ^15.2.5
- `eslint-plugin-promise` ^6.0.1
- `eslint-plugin-react` ^7.31.7
- `expo` ~53.0.27
- `expo-asset` ~11.1.7
- `expo-document-picker` ~13.1.6
- `expo-file-system` ~18.1.11
- `expo-font` ~13.3.2
- `expo-print` ~14.1.4
- `expo-sharing` ~13.1.5
- `expo-splash-screen` ~0.30.10
- `expo-status-bar` ~2.2.3
- `expo-system-ui` ~5.0.11
- `lottie-react-native` 7.3.3
- `patch-package` ^8.0.1
- `react` 19.0.0
- `react-dom` 19.0.0
- `react-hook-form` 7.89.0
- `react-native` 0.79.6
- `react-native-dropdown-picker` ^5.4.2
- `react-native-esc-pos-printer` ^4.5.1
- `react-native-gesture-handler` ~2.24.0
- `react-native-paper` ^5.0.0-rc.5
- `react-native-reanimated` ~3.17.4
- `react-native-safe-area-context` 5.4.0
- `react-native-screens` ~4.11.1
- `react-native-snackbar` ^2.9.0
- `react-native-vector-icons` ^9.2.0
- `react-native-web` ^0.20.0
- `typescript` ~5.8.3
- `xlsx` ^0.18.5
- `zustand` 5.0.15

## 13. Validation and maintenance

Recommended checks before merging:

```powershell
npm run docs:check
npm run lint
npx tsc --noEmit
```

Generated source inventories can contain legacy routes or services that are not currently reachable. Treat reachability as a review signal and confirm behavior before deleting code.

## 14. Complete source inventory

This section is intentionally exhaustive. It lists every application source file scanned by the generator, its detected declarations, and its direct local-module relations. Imports from third-party packages are represented in the dependency section.

### Application files and declarations

| File | Declarations |
|---|---|
| `App.tsx` | RootStack (line 315), queryClient (line 319), navigationRef (line 323), theme (line 327), ExitConfirmationHandler (line 353), subscription (line 367), App (line 455) |
| `components/AttendanceLeavePrimitives.tsx` | Field (line 4), Button (line 8), State (line 11), styles (line 16) |
| `components/ClassList.tsx` | ClassValueMode (line 10), ClassListProps (line 12), ClassList (line 37), styles (line 48), focused (line 50), classes (line 72), items (line 80), zIndexProp (line 145), useStyles (line 171) |
| `components/ConfirmProvider.tsx` | ReactNode (line 8), AlertType (line 20), AlertOptions (line 22), ConfirmOptions (line 29), DialogRequest (line 37), DialogRequestOptions (line 58), ConfirmContextValue (line 62), ConfirmContext (line 83), getErrorMessage (line 86), value (line 96), apiMessage (line 104), ConfirmProvider (line 121), theme (line 127), queue (line 131), nextId (line 133), enqueue (line 134), item (line 140), finish (line 154), completed (line 156), next (line 157), showAlertWithOptions (line 163), showAlert (line 176), confirm (line 186), showError (line 199), pending (line 220), alertColor (line 225), useConfirm (line 300), context (line 302) |
| `components/DashboardNavTiles.tsx` | NavTileItem (line 38), renderNavTile (line 49), isSecondColItem (line 63), isLastItem (line 66), addMarginRight (line 69), styles (line 73), useNavStyles (line 102), DashboardNavTiles (line 144), user (line 165), role (line 170), navigation (line 179), isPrincipal (line 185), isAdmin (line 188), isTeacher (line 191), isParent (line 194), canCreateAdmin (line 205), canViewAdminList (line 208), canViewClassData (line 217), isParentDashboard (line 227), tiles (line 234) |
| `components/DashboardPaymentTracker.tsx` | getSafeAmount (line 6), amount (line 17), data (line 22), amount (line 25), numericAmount (line 35), PaymentTrackerItem (line 45), styles (line 53), amount (line 54), useTrackerItemStyles (line 67), DashboardPaymentTracker (line 90) |
| `components/header/HeaderLeftDefault.tsx` | HeaderLeftDefault (line 5), styles (line 7), useStyles (line 14) |
| `components/header/index.ts` | — |
| `components/icon/icon.tsx` | sizeMap (line 20), iconPacks (line 29), IconProps (line 46), Icon (line 51), IconComponent (line 54), sizeVal (line 55) |
| `components/icon/iconTypes.ts` | IconPackType (line 1), IconSize (line 16) |
| `components/icon/index.ts` | — |
| `components/index.ts` | — |
| `components/ModuleNavigationBar.tsx` | NavItem (line 15), roleItems (line 21), roleLabels (line 56), getInitials (line 64), ModuleNavigationBarProps (line 67), ModuleNavigationBar (line 72), isCompact (line 75), user (line 76), logout (line 77), role (line 80), items (line 81), visibleItems (line 82), initials (line 83), navigateTo (line 86), handleLogout (line 91), active (line 113), styles (line 219) |
| `components/MonthDropdown.tsx` | months (line 3), Props (line 18), MonthDropdown (line 25), zIndexProp (line 33) |
| `components/Page.tsx` | Loader (line 6), styles (line 8), Error (line 30), styles (line 32), Page (line 55), styles (line 69), useStyles (line 83) |
| `components/PaymentForm.tsx` | PaymentForm (line 7), styles (line 18), useStyles (line 213) |
| `components/SiblingsForm.tsx` | SiblingFormType (line 7), Props (line 9), SiblingsForm (line 14), addSibling (line 19), newList (line 22), deleteSibling (line 27), newList (line 30), onChange (line 35), styles (line 100) |
| `components/StudentDetailsCard.tsx` | useStyles (line 11), StudentDetailsCard (line 36), styles (line 44), navigation (line 45), totalFee (line 55), arrearsAmount (line 59), safePendingAmount (line 62), discountAmount (line 65), paidAmount (line 66) |
| `components/StudentList.tsx` | Student (line 10), StudentListProps (line 22), StudentList (line 31), selectedSet (line 39), allSelected (line 44), selectedCount (line 50), toggleStudent (line 54), selectAll (line 64), nextIds (line 67), deselectVisibleStudents (line 76), visibleIds (line 78), toggleSelectAll (line 86), checked (line 149), styles (line 255) |
| `components/TransactionItem.tsx` | TransactionItem (line 14), styles (line 24), useStyles (line 77) |
| `hooks/index.ts` | — |
| `hooks/usePasswordInput.ts` | usePasswordInput (line 2), onChangePassword (line 5), onIconPress (line 11), iconProps (line 24) |
| `index.js` | — |
| `navigation/index.ts` | — |
| `navigation/modules.ts` | CommonModuleKey (line 1), CommonModule (line 8), CommonScreens (line 15), COMMON_MODULES (line 34) |
| `navigation/screens.ts` | RootScreens (line 25) |
| `screens/admin/admin.styles.ts` | adminStyles (line 2) |
| `screens/admin/AdminAttendanceCalendar.tsx` | AdminAttendanceCalendar (line 3), items (line 5) |
| `screens/admin/AdminCommunication.tsx` | AdminCommunication (line 3), items (line 5) |
| `screens/admin/AdminDashboard.tsx` | DashboardData (line 22), formatCurrency (line 26), formatDate (line 36), getErrorMessage (line 49), errorObject (line 59), apiMessage (line 68), SummaryCardProps (line 86), SummaryCard (line 94), AttendanceRowProps (line 129), AttendanceRow (line 135), DashboardModule (line 162), DASHBOARD_MODULES (line 170), AdminDashboard (line 293), navigation (line 295), loadDashboard (line 307), response (line 318), styles (line 657) |
| `screens/admin/AdminFeatureCard.tsx` | AdminFeatureCardProps (line 4), AdminFeatureCard (line 12), styles (line 36) |
| `screens/admin/AdminFeatureMenuScreen.tsx` | Props (line 15), FeatureDefinition (line 20), FEATURES (line 28), AdminFeatureMenu (line 129), styles (line 175) |
| `screens/admin/AdminFinanceManagement.tsx` | metrics (line 4), AdminFinanceManagement (line 12) |
| `screens/admin/AdminLeaveApprovals.tsx` | AdminLeaveApprovals (line 7), load (line 12), decide (line 14), styles (line 17) |
| `screens/admin/AdminModulePlaceholder.tsx` | AdminModulePlaceholderProps (line 3), AdminModulePlaceholder (line 9) |
| `screens/admin/AdminReports.tsx` | AdminReports (line 3), items (line 5) |
| `screens/admin/AdminSchoolSettings.tsx` | AdminSchoolSettings (line 3), items (line 5) |
| `screens/admin/AdminStaffManagement.tsx` | AdminStaffManagement (line 3), items (line 5) |
| `screens/admin/AdminStudentDetails.tsx` | Props (line 14), unwrap (line 19), AdminStudentDetails (line 26), entries (line 77) |
| `screens/admin/AdminStudentEdit.tsx` | Props (line 17), FormState (line 22), emptyForm (line 43), unwrap (line 64), value (line 71), AdminStudentEdit (line 78), update (line 86), load (line 92), response (line 95), student (line 98), save (line 139), field (line 197), locked (line 198) |
| `screens/admin/AdminStudentManagement.tsx` | Props (line 17), StudentRecord (line 22), FILTERS (line 32), asArray (line 34), normalize (line 43), AdminStudentManagement (line 69), loadStudents (line 80), response (line 91), message (line 98), visibleStudents (line 108), query (line 110), matchesSearch (line 113), matchesFilter (line 117), renderStudent (line 131), styles (line 265) |
| `screens/admin/AdminStudentRegistration.tsx` | Props (line 17), Option (line 22), FormState (line 24), initialForm (line 44), getRoot (line 64), getArray (line 66), toOption (line 73), value (line 80), label (line 87), normalizeOptions (line 97), root (line 99), AdminStudentRegistration (line 113), update (line 123), loadOptions (line 129), response (line 131), options (line 132), submit (line 160), required (line 162), renderOptions (line 204), renderInput (line 232) |
| `screens/admin/AdminTeacherAttendance.tsx` | TeacherAttendanceStatus (line 35), TeacherAttendance (line 41), Teacher (line 48), AttendanceState (line 59), COLORS (line 69), getErrorMessage (line 92), responseMessage (line 97), AdminTeacherAttendance (line 129), showSnackbar (line 159), loadTeachers (line 175), response (line 186), loadedTeachers (line 191), initialAttendance (line 197), existingAttendance (line 204), markAttendanceMutation (line 254), updateStatus (line 267), updateLeaveType (line 290), updateRemark (line 313), markAllPresent (line 336), updatedAttendance (line 338), summary (line 366), status (line 374), attendancePercentage (line 405), submitAttendance (line 419), teachersOnLeaveWithoutType (line 431), teacherAttendance (line 434), payload (line 451), teacherAttendance (line 456), status (line 458), changeDate (line 514), current (line 516), nextDate (line 525), renderStatus (line 539), selected (line 545), renderTeacher (line 573), teacherAttendance (line 581), status (line 582), remarkOpen (line 585), renderHeader (line 716), today (line 778), renderEmpty (line 925), renderFooter (line 954), styles (line 1023) |
| `screens/admin/BulkImportScreen.tsx` | BulkImportScreen (line 8), chooseFile (line 15), result (line 20), asset (line 35), selectedFileName (line 47), isCsv (line 49), isXlsx (line 51), isXls (line 52), formData (line 66), browserFile (line 70), previewResult (line 99), commit (line 121), previewId (line 128), message (line 164), styles (line 252) |
| `screens/admin/DashboardModuleCard.tsx` | DashboardModuleCardProps (line 8), DashboardModuleCard (line 15), styles (line 47) |
| `screens/CouponListScreen.tsx` | keyExtractor (line 46), CouponCard (line 48), navigation (line 50), styles (line 54), fetchStudent (line 64), studentDetails (line 74), CouponListScreen (line 185), renderCouponCard (line 199), useStyles (line 225) |
| `screens/CreateCouponScreen.tsx` | generateCoupon (line 9), CreateCouponScreen (line 19), navigation (line 32), validateClass (line 33), validateDiscAmount (line 46), validateCoupon (line 59), validateForm (line 72), onSave (line 76), isValid (line 78), styles (line 104), useStyles (line 181) |
| `screens/EditStudentScreen.tsx` | Props (line 75), AcademicYearOption (line 86), ClassOption (line 94), SectionOption (line 101), getInitials (line 112), parts (line 119), EditStudentScreen (line 142), styles (line 147), user (line 153), logout (line 158), isMobile (line 168), isTablet (line 171), horizontalPadding (line 175), preFetchedData (line 187), queryClient (line 196), initialAcademicYearId (line 260), initialClassNumber (line 264), initialSectionName (line 275), showSnackbar (line 408), availableAcademicYears (line 430), availableClasses (line 456), result (line 500), year (line 505), classes (line 508), item (line 522), classesForSelectedYear (line 558), selectedClassDetails (line 599), availableSections (line 623), validateData (line 749), feeFields (line 900), field (line 921), onSubmit (line 950), siblings (line 968), editPayload (line 975), updatedStudent (line 1065), handleLogout (line 1119), renderError (line 1143), renderOption (line 1165), renderProfileMenu (line 1211), renderNavbar (line 1395), renderStudentSummary (line 1590), classNumber (line 1593), useStyles (line 2851) |
| `screens/HomeScreen.tsx` | HomeScreenProps (line 25), HomeScreen (line 36), user (line 40), validRoles (line 147) |
| `screens/index.ts` | — |
| `screens/Invoice.tsx` | InvoiceTransaction (line 19), InvoiceStudent (line 40), SCHOOL (line 54), money (line 64), safe (line 66), buildReceiptHtml (line 74), th (line 91), rowsHtml (line 92), pageW (line 102), pageM (line 104), bodyW (line 105), win (line 263), downloadHtmlFile (line 285), blob (line 286), url (line 287), a (line 288), InfoRow (line 300), s (line 301), FeeRow (line 313), s (line 314), rowStyles (line 322), Invoice (line 334), styles (line 337), showMsg (line 348), name (line 360), admissionNo (line 362), phoneNo (line 363), studentClass (line 364), sectionName (line 365), paidTuitionFee (line 366), paidTextBookFee (line 368), paidNoteBookFee (line 369), paidDiary (line 370), paidTie (line 371), paidBelt (line 372), paidArrears (line 373), paidOther (line 374), paidAmount (line 375), remainingAmount (line 376), paymentRows (line 377), receiptParams (line 394), handleA4 (line 407), html (line 410), handlePrint (line 426), html (line 429), handleThermal (line 436), html (line 440), useStyles (line 588) |
| `screens/LoginScreen.tsx` | LoginNavigationProp (line 46), LoginScreen (line 57), styles (line 63), setUserDetailsFromResponse (line 70), request (line 145), result (line 163), role (line 206), validRoles (line 236), status (line 306), serverMessage (line 311), onPress (line 381), isSchoolLogin (line 416), identifier (line 425), isEmail (line 477), normalizedPhone (line 480), isMobile (line 487), useStyles (line 762) |
| `screens/OldStudentRegistrationFormScreen.tsx` | OldStudentRegistrationFormScreen (line 40), styles (line 71), navigation (line 74), showError (line 87), onPress (line 105), trimmedAdmissionNo (line 107), student (line 131), useStyles (line 250) |
| `screens/parent/ParentChildDetailsScreen.tsx` | ParentChild (line 41), ParentChildDetailsParams (line 71), RootStackParamList (line 81), NavigationProp (line 86), RouteType (line 92), ParentChildDetailsScreen (line 104), navigation (line 107), route (line 110), child (line 113), initial (line 165), InfoRow (line 571), QuickAction (line 616), formatRelationship (line 682), styles (line 712) |
| `screens/parent/ParentDashboard.tsx` | Parent (line 46), ParentChild (line 53), ParentDashboardResponse (line 83), NavigationProp (line 94), ParentDashboardScreen (line 104), navigation (line 106), parent (line 249), children (line 252), firstName (line 260), renderChild (line 272), renderEmptyChildren (line 552), formatRelationship (line 865), getStatusStyle (line 887), getStatusDotStyle (line 908), getStatusTextStyle (line 929), styles (line 955) |
| `screens/parent/ParentResultsScreen.tsx` | Child (line 6), SubjectResult (line 11), ExamResult (line 15), ParentResultsScreen (line 20), theme (line 22), selectedChild (line 32), selectedExam (line 34), loadChildren (line 35), data (line 37), loadResults (line 41), data (line 44), nextResults (line 45), onRefresh (line 62), styles (line 112) |
| `screens/platform/AdminProfileScreen.tsx` | ProfileScreenProps (line 36), AdminProfileScreen (line 44), theme (line 48), loadProfile (line 76), response (line 81), userProfile (line 84), onRefresh (line 124), response (line 128), userProfile (line 131), startEditing (line 164), cancelEditing (line 180), saveProfile (line 196), response (line 209), updatedProfile (line 215), SectionHeader (line 622), InfoRow (line 650), getInitials (line 689), parts (line 693), formatRole (line 717), formatDateTime (line 737), date (line 741), styles (line 760) |
| `screens/platform/CreatePrincipalScreen.tsx` | ScreenRouteProp (line 55), NavigationProp (line 60), FormErrors (line 66), MAX_NAME_LENGTH (line 80), MAX_EMAIL_LENGTH (line 82), MAX_PASSWORD_LENGTH (line 84), MAX_PHONE_LENGTH (line 86), MAX_DESIGNATION_LENGTH (line 88), CreatePrincipalScreen (line 95), navigation (line 97), route (line 100), queryClient (line 109), showMessage (line 196), clearError (line 219), next (line 230), isValidEmail (line 246), isValidPhone (line 255), digits (line 264), getPasswordStrength (line 276), validateField (line 346), validate (line 500), newErrors (line 502), cleanName (line 504), cleanEmail (line 508), passwordStrength (line 637), formReady (line 651), onCreatePrincipal (line 685), response (line 711), formatted (line 1201), SectionHeader (line 1746), FieldLabel (line 1813), FieldFeedback (line 1851), ReviewRow (line 1947) |
| `screens/platform/CreateSchoolScreen.styles.ts` | styles (line 15) |
| `screens/platform/CreateSchoolScreen.tsx` | NavigationProp (line 49), FormErrors (line 54), SUBSCRIPTION_PLANS (line 78), MAX_SCHOOL_CODE_LENGTH (line 101), MAX_SCHOOL_NAME_LENGTH (line 104), MAX_ADDRESS_LENGTH (line 106), MAX_BOARD_LENGTH (line 108), MAX_PHONE_LENGTH (line 110), MAX_STUDENTS (line 112), MAX_STAFF_ACCOUNTS (line 114), CreateSchoolScreen (line 121), navigation (line 123), clearError (line 225), next (line 236), showMessage (line 251), validateEmail (line 275), validatePhone (line 288), cleaned (line 297), validateCode (line 308), validateInteger (line 318), number (line 331), validateField (line 347), validateForm (line 554), newErrors (line 556), cleanCode (line 561), cleanName (line 596), formReady (line 743), onCreateSchool (line 769), cleanCode (line 795), cleanName (line 800), response (line 804), handleNumericChange (line 905), numeric (line 923), formatted (line 1059), formatted (line 1449), selected (line 1539), FormSection (line 1987), FieldLabel (line 2077), FieldFeedback (line 2115), PlanCard (line 2211), ReviewRow (line 2279) |
| `screens/platform/PlatformAdminDashboard.tsx` | DimensionValue (line 19), PlatformStats (line 65), School (line 86), SchoolsResponse (line 137), SortOption (line 142), StatusFilter (line 149), Props (line 162), STATUS_FILTERS (line 173), SORT_OPTIONS (line 199), getStatusStyle (line 227), formatDate (line 263), parsed (line 271), getDaysUntilExpiry (line 292), expiry (line 300), today (line 311), DashboardModule (line 337), DASHBOARD_MODULES (line 344), getExpiryInfo (line 366), days (line 370), PlatformAdminDashboard (line 411), isSmallScreen (line 423), isTablet (line 426), isDesktop (line 430), horizontalPadding (line 433), logout (line 446), user (line 452), error (line 587), message (line 597), onRefresh (line 617), handleLogout (line 658), filteredSchools (line 684), schools (line 687), query (line 692), filtered (line 697), status (line 702), matchesStatus (line 706), matchesSearch (line 712), firstDate (line 769), secondDate (line 776), attentionSchools (line 813), schools (line 816), status (line 824), expiry (line 828), initialLoading (line 851), fetching (line 855), statCardWidth (line 865), renderSchool (line 875), status (line 881), statusStyle (line 885), expiryInfo (line 890), renderHeader (line 1320), expiry (line 2000), status (line 2005), active (line 2220), renderProfileDropdown (line 2360), SectionHeading (line 2653), StatCardProps (line 2693), StatCard (line 2703), SchoolStat (line 2802), LoadingState (line 2863), EmptySchools (line 2937), formatNumber (line 3046), getInitials (line 3055), parts (line 3064), getFirstName (line 3088), getGreeting (line 3104), hour (line 3107), formatStatus (line 3121) |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | RouteProps (line 63), NavigationProp (line 68), Principal (line 74), SchoolCounts (line 91), School (line 104), AcademicYear (line 135), SchoolResponse (line 144), PlatformAdminSchoolDetails (line 155), route (line 157), navigation (line 160), queryClient (line 164), isMobile (line 173), isSmallMobile (line 177), deleteConfirmationRef (line 227), pendingDeleteRef (line 230), showMessage (line 296), value (line 308), serialized (line 318), onCreatePrincipal (line 337), onChangePrincipal (line 361), onDeletePrincipal (line 384), confirmed (line 388), updateStatus (line 424), response (line 446), confirmSuspend (line 531), confirmed (line 535), confirmReactivate (line 552), confirmed (line 555), exportFullSchool (line 568), result (line 575), exportYear (line 589), result (line 594), openDeleteConfirmation (line 608), closeDeleteConfirmation (line 624), submitDeleteConfirmation (line 636), confirmation (line 642), action (line 653), confirmDeleteYear (line 676), preview (line 685), confirmed (line 699), expectedText (line 716), confirmArchive (line 765), confirmed (line 768), confirmRestore (line 805), confirmPermanentDelete (line 823), expectedText (line 838), confirmed (line 840), result (line 864), school (line 1043), principal (line 1046), counts (line 1050), academicYears (line 1054), isActive (line 1056), isSuspended (line 1061), statusLabel (line 1066), SectionCard (line 2318), InfoRow (line 2418), StatCard (line 2491), StatusBadge (line 2572), EmptyPrincipal (line 2618), getErrorMessage (line 2695), message (line 2700), value (line 2707), serialized (line 2722), getInitials (line 2737), parts (line 2746), formatStatus (line 2782), formatDate (line 2801), date (line 2810), getStatusStyle (line 2839), deleteModalStyles (line 2874) |
| `screens/platform/PlatformSchoolsScreen.tsx` | Principal (line 50), PlatformSchool (line 57), PlatformSchoolsResponse (line 74), Props (line 78), getStatusColors (line 84), PlatformSchoolsScreen (line 115), schools (line 149), filteredSchools (line 152), query (line 155), totalStudents (line 181), activeSchools (line 188), renderSchool (line 195), status (line 201), Metric (line 405), SummaryCard (line 422) |
| `screens/principal/AcademicYearManagementScreen.tsx` | AcademicYear (line 51), AcademicYearsResponse (line 61), CreateAcademicYearPayload (line 65), PopulateAcademicYearPayload (line 72), PopulateAcademicYearResponse (line 77), AcademicYearManagementScreen (line 101), styles (line 103), navigation (line 104), queryClient (line 106), showSnackbar (line 186), academicYearsQuery (line 203), academicYears (line 209), years (line 214), currentYear (line 218), currentAcademicYear (line 231), selectedAcademicYear (line 244), createMutation (line 262), setCurrentMutation (line 311), populateMutation (line 353), summary (line 388), resetCreateForm (line 419), openCreateModal (line 431), closeCreateModal (line 441), isValidDate (line 457), handleCreateYear (line 472), name (line 475), start (line 477), end (line 480), parsedStart (line 504), parsedEnd (line 511), handleSetCurrent (line 544), formatDate (line 561), parsed (line 566), openPopulateModal (line 581), target (line 600), source (line 607), closePopulateModal (line 630), sourceYears (line 655), targetYears (line 673), handlePopulate (line 691), handleManageClasses (line 736), renderCurrentYear (line 752), renderAcademicYear (line 940), selected (line 947), renderHeader (line 1125), renderEmpty (line 1340), renderYearOption (line 1395), useStyles (line 2042) |
| `screens/principal/AdminDetailsScreen.tsx` | Admin (line 50), NavigationProp (line 71), PrincipalAdminDetailsScreen (line 81), navigation (line 84), route (line 87), queryClient (line 90), adminId (line 93), showMessage (line 111), admins (line 141), admin (line 145), statusMutation (line 157), statusText (line 282), passwordStatus (line 287), formatDate (line 298), toggleStatus (line 316), DetailRow (line 777), styles (line 817) |
| `screens/principal/BulkImportExportScreen.tsx` | Props (line 8), formats (line 10), BulkImportExportScreen (line 11), openDropdown (line 15), renderDropdown (line 16), selectedOption (line 17), chooseFile (line 26), validate (line 27), commit (line 31), saveStaff (line 32), exportFile (line 33), blob (line 35), url (line 36), bytes (line 38), base64 (line 40), uri (line 41), Button (line 43), allModules (line 44), label (line 59) |
| `screens/principal/ClassDetailsScreen.tsx` | PrincipalClassDetailsScreenProps (line 68), ClassDetails (line 77), PrincipalClassDetailsScreen (line 96), styles (line 100), navigation (line 101), isSmallScreen (line 113), isTablet (line 116), horizontalPadding (line 120), user (line 140), logout (line 145), createSectionMutation (line 222), message (line 248), handleCreateSection (line 263), trimmedName (line 265), response (line 323), renderCreateSectionModal (line 389), sections (line 519), message (line 531), searchValue (line 549), filteredSections (line 554), totalStudents (line 579), assignedTeachers (line 589), handleLogout (line 599), goBack (line 620), handleRefresh (line 628), openSectionStudents (line 637), renderNavbar (line 652), renderProfileDropdown (line 805), renderPageHeader (line 1022), renderClassHero (line 1091), renderFees (line 1224), renderSectionHeader (line 1284), renderSearch (line 1336), renderSection (line 1418), renderEmpty (line 1593), renderFee (line 1800), displayValue (line 1805), getInitials (line 1838), parts (line 1845), formatNumber (line 1867), feeStyles (line 1886), useStyles (line 1915) |
| `screens/principal/ClassManagementScreen.tsx` | AcademicYear (line 23), ClassItem (line 31), formatDate (line 48), date (line 51), getTotalFee (line 64), ClassManagementScreen (line 77), loadAcademicYears (line 118), response (line 122), years (line 125), currentYear (line 133), loadClasses (line 158), response (line 167), normalizedClasses (line 172), selectedYear (line 222), onRefresh (line 238), openCreateModal (line 255), openEditModal (line 272), validateForm (line 301), fees (line 350), saveClass (line 379), confirmDelete (line 462), confirmed (line 465), deleteClass (line 477), renderClass (line 513), totalFee (line 519), FeeItem (line 1113), SummaryItem (line 1131), Input (line 1149), styles (line 1191) |
| `screens/principal/ExamSetupScreen.tsx` | dateOnly (line 14), date (line 17), isDate (line 21), ExamSetupScreen (line 25), route (line 28), academicYearId (line 29), load (line 48), visibleExams (line 74), matchesSearch (line 76), matchesPublished (line 78), resetForm (line 82), openCreate (line 92), openEdit (line 97), validate (line 108), save (line 119), validationError (line 121), payload (line 130), togglePublished (line 153), next (line 156), confirmed (line 157), confirmDelete (line 184), confirmed (line 186), renderExam (line 210), styles (line 354) |
| `screens/principal/ExamSubjectsScreen.tsx` | ExamSubjectsScreen (line 8), route (line 10), academicYearId (line 11), loadBase (line 35), loadRows (line 52), params (line 56), visibleRows (line 70), formSubjects (line 74), openCreate (line 75), openEdit (line 80), save (line 85), max (line 86), weight (line 87), payload (line 92), remove (line 101), confirmed (line 103), renderRow (line 131), styles (line 182) |
| `screens/principal/ExamTimetableScreen.tsx` | dateOnly (line 8), d (line 10), validDate (line 14), validTime (line 15), ExamTimetableScreen (line 16), route (line 18), academicYearId (line 19), loadBase (line 44), loadEntries (line 61), params (line 65), visibleEntries (line 79), formSubjects (line 84), openCreate (line 85), openEdit (line 90), save (line 94), payload (line 99), remove (line 112), confirmed (line 114), renderEntry (line 140), styles (line 190) |
| `screens/principal/PrincipalAcademicsScreen.tsx` | AcademicTile (line 10), PrincipalAcademicsScreen (line 15), styles (line 17), navigation (line 18), user (line 19), logout (line 20), notify (line 23), handleLogout (line 26), confirmed (line 27), tiles (line 49), openTile (line 65), currentAcademicYearId (line 75), currentAcademicYearId (line 97), currentAcademicYearId (line 119), currentAcademicYearId (line 141), currentAcademicYearId (line 163), currentAcademicYearId (line 185), currentAcademicYearId (line 207), currentAcademicYearId (line 229), currentAcademicYearId (line 251), useStyles (line 333) |
| `screens/principal/PrincipalAdminsScreen.tsx` | Admin (line 50), NavigationProp (line 83), PrincipalAdminsScreen (line 93), styles (line 95), navigation (line 97), admins (line 144), filteredAdmins (line 152), value (line 155), renderAdmin (line 276), useStyles (line 726) |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | SummaryCard (line 56), PrincipalAttendanceDashboardScreen (line 68), styles (line 71), navigation (line 79), user (line 91), message (line 166), changeDate (line 191), current (line 195), next (line 201), isToday (line 220), formatPercentage (line 231), studentCards (line 247), summary (line 252), renderSummaryCard (line 334), refreshing (line 411), useStyles (line 1531) |
| `screens/principal/PrincipalClassesScreen.tsx` | ClassCount (line 53), PrincipalClassesScreen (line 63), styles (line 65), navigation (line 72), user (line 84), academicYearId (line 99), classCounts (line 133), openClass (line 141), renderClass (line 159), studentCount (line 165), useStyles (line 872) |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | Navigation (line 30), Props (line 32), Student (line 40), SectionTeacher (line 46), SectionResponse (line 56), AvailableTeacher (line 79), AvailableTeachersResponse (line 91), PrincipalClassStudentsScreen (line 95), navigation (line 97), queryClient (line 98), user (line 100), logout (line 101), isSmallScreen (line 104), showMessage (line 112), sectionQuery (line 117), classId (line 126), classSectionsQuery (line 128), teachersQuery (line 137), assignTeacherMutation (line 148), removeTeacherMutation (line 170), section (line 189), classDetails (line 191), students (line 192), classNumber (line 193), sectionName (line 194), assignedSection (line 195), sections (line 197), classTeacher (line 203), filteredStudents (line 206), value (line 208), availableTeachers (line 220), value (line 222), teachers (line 223), openTeacherModal (line 238), closeTeacherModal (line 244), submitTeacherAssignment (line 254), confirmRemoveTeacher (line 266), openStudent (line 274), fullStudent (line 277), handleLogout (line 291), renderStudent (line 299), selected (line 619), getInitials (line 706), parts (line 711), styles (line 722) |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | AcademicYear (line 65), AcademicYearResponse (line 73), AssignmentResponse (line 77), PrincipalClassTeachersScreen (line 98), styles (line 100), navigation (line 102), isSmallScreen (line 110), isDesktop (line 113), user (line 121), showMessage (line 263), loadAcademicYears (line 277), response (line 284), data (line 288), years (line 291), current (line 301), loadAssignments (line 341), service (line 368), response (line 375), loadTeachers (line 414), response (line 421), handleRefresh (line 485), totalSections (line 510), assignedSections (line 513), unassignedSections (line 521), filteredAssignments (line 530), query (line 533), isAssigned (line 541), values (line 564), filteredTeachers (line 591), query (line 594), values (line 606), openTeacherModal (line 633), closeTeacherModal (line 654), handleAssignTeacher (line 673), handleRemoveTeacher (line 743), confirmed (line 751), renderHeader (line 792), selectedYear (line 794), selected (line 959), renderSection (line 1232), teacher (line 1239), renderTeacherModal (line 1580), selected (line 1738), currentlyAssignedElsewhere (line 1742), SummaryCard (line 2133), FilterButton (line 2207), getInitials (line 2265), parts (line 2273), formatDate (line 2295), date (line 2304), useStyles (line 2328) |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | FeeKey (line 60), FeeComponent (line 69), PayingAmountMap (line 76), StudentClass (line 79), StudentSection (line 85), Student (line 91), getClassDisplayName (line 141), getSectionDisplayName (line 166), formatAmount (line 191), PrincipalCollectFeeScreen (line 208), styles (line 211), navigation (line 219), route (line 226), queryClient (line 236), totalAmount (line 334), payingAmount (line 357), amounts (line 362), searchStudentMutation (line 406), initialAdmissionNo (line 631), searchStudent (line 642), value (line 645), updateFee (line 674), numericValue (line 711), safeValue (line 733), renderPaymentMode (line 775), selected (line 781), recordPayment (line 826), tuitionFee (line 925), textBookFee (line 931), noteBookFee (line 938), diary (line 945), tie (line 952), belt (line 959), arrears (line 966), allAmounts (line 973), pendingAmount (line 1047), componentTotal (line 1122), payload (line 1159), result (line 1229), message (line 1353), useStyles (line 1910) |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | NavigationProp (line 48), PrincipalCreateAdminScreen (line 58), navigation (line 60), queryClient (line 63), showMessage (line 176), createAdminMutation (line 194), validate (line 257), normalizedPhone (line 318), handleCreateAdmin (line 414) |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | PrincipalCreateTeacherScreen (line 35), navigation (line 37), showMessage (line 75), validate (line 88), newErrors (line 90), onCreateTeacher (line 127), response (line 140) |
| `screens/principal/PrincipalDashboard.tsx` | PrincipalTile (line 58), PrincipalDashboard (line 84), styles (line 86), navigation (line 88), isSmallScreen (line 103), isTablet (line 106), isDesktop (line 110), horizontalPadding (line 113), user (line 126), logout (line 132), DashboardFilter (line 161), comingSoon (line 221), handleLogout (line 235), fetchPrincipalSummary (line 261), students (line 276), teachers (line 280), parents (line 284), classes (line 288), fetchPrincipalSummary (line 314), currentAcademicYearId (line 317), results (line 319), getResponseData (line 334), studentsResponse (line 345), teachersResponse (line 347), parentsResponse (line 348), classesResponse (line 349), getItems (line 350), students (line 371), teachers (line 373), parents (line 374), classes (line 375), tiles (line 399), groupedTiles (line 944), sections (line 946), principalSummary (line 976), renderSummaryCard (line 1007), renderHeader (line 1046), renderSectionHeading (line 1408), renderTile (line 1453), renderSection (line 1504), renderProfileDropdown (line 1576), filterOptions (line 1828), filteredTiles (line 1838), renderTilesGrid (line 1848), renderFilterBar (line 1873), isActive (line 1888), getSectionSubtitle (line 1982), getInitials (line 2037), parts (line 2045), getFirstName (line 2078), getGreeting (line 2098), hour (line 2100), useStyles (line 2127) |
| `screens/principal/PrincipalDefaultersScreen.tsx` | PendingDuesStudent (line 58), PendingDuesSummary (line 91), PendingDuesClassSummary (line 98), PendingDuesResponse (line 104), ClassOption (line 146), ClassSummary (line 152), PrincipalDefaultersScreen (line 171), styles (line 173), navigation (line 178), percentages (line 277), showSnackbar (line 303), generateReport (line 329), data (line 339), refresh (line 394), data (line 404), openStudent (line 439), student (line 452), formatAmount (line 493), percentageLabel (line 516), item (line 519), csvCell (line 538), text (line 540), exportReportAsExcel (line 543), headers (line 551), rows (line 568), csv (line 586), blob (line 596), url (line 599), anchor (line 600), fileUri (line 610), exportReportAsPdf (line 630), rows (line 638), html (line 654), printWindow (line 696), result (line 720), renderStudent (line 746), renderClassSummary (line 1052), renderHeader (line 1079), useStyles (line 1359) |
| `screens/principal/PrincipalFinanceScreen.tsx` | CollectionCard (line 57), FinanceReport (line 65), toAmount (line 78), amount (line 82), formatAmount (line 90), PrincipalFinanceScreen (line 104), styles (line 106), navigation (line 112), user (line 124), showSnackbar (line 143), dailyTotal (line 251), weeklyTotal (line 257), monthlyTotal (line 263), monthlyWalletTotal (line 270), error (line 283), message (line 292), loading (line 310), refreshing (line 315), refresh (line 326), collectionCards (line 339), reports (line 425), openDashboard (line 502), openReport (line 515), renderCollectionCard (line 557), renderReport (line 697), renderHeader (line 792), renderFooter (line 1119), useStyles (line 1246) |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | ParentChild (line 50), Parent (line 78), RouteProps (line 106), PrincipalParentDetailsScreen (line 117), route (line 120), navigation (line 123), queryClient (line 130), showMessage (line 170), onToggleStatus (line 195), response (line 217), initial (line 279), InfoRow (line 687), formatRelationship (line 734), formatDate (line 764), date (line 772), styles (line 798) |
| `screens/principal/PrincipalParentsScreen.tsx` | ParentChild (line 44), Parent (line 74), NavigationProp (line 102), PrincipalParentsScreen (line 112), styles (line 115), navigation (line 118), parents (line 143), filteredParents (line 152), value (line 158), renderParent (line 197), children (line 203), useStyles (line 542) |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | PercentageOption (line 70), ClassOption (line 75), formatAmount (line 85), number (line 89), escapeHtml (line 103), getClassName (line 133), PrincipalPendingDuesScreen (line 154), styles (line 157), navigation (line 160), percentageOptions (line 272), updateClassOptions (line 317), values (line 321), unique (line 325), options (line 329), loadInitialReport (line 347), data (line 350), showMessage (line 384), generateReport (line 408), data (line 417), refreshReport (line 463), data (line 472), openStudent (line 494), student (line 501), students (line 526), groupedStudents (line 535), groups (line 538), key (line 548), createStudentRows (line 587), buildPdfHtml (line 686), generatedAt (line 693), rows (line 699), classRows (line 705), downloadPdf (line 1018), html (line 1042), result (line 1046), downloadExcel (line 1127), studentRows (line 1156), studentSheet (line 1225), classRows (line 1236), classSheet (line 1254), summarySheet (line 1265), workbook (line 1306), base64 (line 1335), fileUri (line 1347), printReport (line 1423), html (line 1447), renderStudent (line 1488), renderClassSection (line 1896), classPending (line 1903), renderSummary (line 1997), renderEmpty (line 2136), useStyles (line 2797) |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | PrincipalReportCardAnalyticsScreen (line 7), route (line 9), academicYearId (line 10), theme (line 11), loadOptions (line 21), data (line 24), selectedExam (line 34), availableClasses (line 36), loadAnalytics (line 38), onRefresh (line 45), metric (line 46), styles (line 88) |
| `screens/principal/PrincipalReportCardsScreen.tsx` | PrincipalReportCardsScreen (line 9), route (line 11), academicYearId (line 12), theme (line 13), loadOptions (line 16), selectedExam (line 18), availableClasses (line 19), loadPreview (line 21), onRefresh (line 23), exportPdf (line 24), completeCards (line 26), esc (line 28), logo (line 29), pages (line 30), html (line 38), printWindow (line 48), file (line 70), togglePublish (line 94), styles (line 116) |
| `screens/principal/PrincipalResultsScreen.tsx` | ResultStudent (line 7), ResultClass (line 8), PrincipalResultsScreen (line 9), route (line 11), academicYearId (line 12), theme (line 13), selectedExam (line 24), classOptions (line 26), visibleClasses (line 27), loadExams (line 28), data (line 31), loadReport (line 35), data (line 38), refresh (line 47), togglePublish (line 49), next (line 52), ok (line 53), styles (line 105) |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | AnyRecord (line 6), PrincipalStudentPerformanceTrendsScreen (line 7), route (line 10), academicYearId (line 11), loadOptions (line 19), result (line 24), loadTrends (line 29), result (line 34), chosenClass (line 43), doExport (line 45), styles (line 105) |
| `screens/principal/PrincipalStudentsScreen.tsx` | Student (line 67), ExportRow (line 100), asText (line 130), getStudentClass (line 142), rawClass (line 144), nestedValue (line 155), getExportRows (line 192), escapeHtml (line 248), buildStudentReportHtml (line 256), columns (line 261), headerHtml (line 292), bodyHtml (line 296), PrincipalStudentsScreen (line 375), styles (line 377), navigation (line 378), isSmallScreen (line 393), isTablet (line 396), horizontalPadding (line 400), user (line 412), logout (line 417), students (line 527), searchValue (line 571), availableClasses (line 576), classSet (line 578), filteredStudents (line 591), studentName (line 594), admissionNo (line 599), className (line 605), matchesSearch (line 607), matchesClass (line 612), totalStudents (line 628), handleLogout (line 636), goToDashboard (line 659), openStudentRegistration (line 670), renderProfileDropdown (line 682), renderPageHeader (line 1101), renderSummary (line 1168), exportRows (line 1344), exportToExcel (line 1350), worksheet (line 1353), workbook (line 1355), base64 (line 1363), fileUri (line 1368), exportToPDF (line 1402), html (line 1405), printStudents (line 1441), html (line 1444), renderSearch (line 1462), renderStudent (line 1650), studentName (line 1656), admissionNo (line 1661), className (line 1666), renderEmpty (line 1802), getInitials (line 2100), parts (line 2107), formatNumber (line 2132), useStyles (line 2145) |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | PrincipalSubjectManagementScreen (line 24), theme (line 28), route (line 29), academicYearId (line 30), notify (line 46), loadData (line 52), selectedClass (line 80), filteredSubjects (line 82), openCreate (line 91), openEdit (line 103), saveSubject (line 111), cleanName (line 113), cleanCode (line 114), duplicate (line 117), payload (line 128), deleteSubject (line 144), confirmed (line 147), active (line 215), styles (line 327) |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | RouteProps (line 42), Teacher (line 51), PrincipalTeacherDetailsScreen (line 81), route (line 86), queryClient (line 98), showMessage (line 129), onToggleStatus (line 146), response (line 155), InfoRow (line 497), formatDate (line 522), date (line 529), styles (line 554) |
| `screens/principal/PrincipalTeachersScreen.tsx` | Teacher (line 35), GetTeachersResponse (line 51), PrincipalTeachersScreen (line 55), navigation (line 57), styles (line 61), teachers (line 109), filteredTeachers (line 117), value (line 119), renderTeacher (line 147), useStyles (line 366) |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | Option (line 16), ClassOption (line 18), Mapping (line 19), PrincipalTeacherSubjectMappingScreen (line 41), theme (line 42), notify (line 62), loadBaseOptions (line 70), loadedYears (line 78), currentYear (line 80), loadYearData (line 89), loadedClasses (line 101), selectedTeacher (line 161), selectedClass (line 163), sections (line 164), selectedSection (line 165), subjects (line 166), selectedSubject (line 167), filteredMappings (line 168), query (line 170), createMapping (line 187), removeMapping (line 214), confirmed (line 215), Picker (line 246), selected (line 266), styles (line 407) |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | DAYS (line 26), PERIODS (line 36), getMessage (line 37), PrincipalTimetableManagementScreen (line 40), theme (line 42), route (line 43), academicYearId (line 44), classes (line 71), teachers (line 73), mappings (line 74), selectedClass (line 75), sections (line 76), selectedSection (line 77), subjects (line 78), eligibleTeachers (line 81), ids (line 84), loadOptions (line 91), data (line 101), nextSections (line 118), loadEntries (line 123), data (line 128), visibleEntries (line 143), query (line 145), openCreateModal (line 159), openEditModal (line 174), saveEntry (line 185), payload (line 197), deleteEntry (line 225), deleteEntryConfirmed (line 239), changeClass (line 248), nextClass (line 251), changeSubject (line 256), possible (line 259), styles (line 420) |
| `screens/ProfileScreen.tsx` | ProfileScreenProps (line 35), ProfileScreen (line 43), theme (line 47), loadProfile (line 75), response (line 80), userProfile (line 83), onRefresh (line 123), response (line 127), userProfile (line 130), startEditing (line 162), cancelEditing (line 178), saveProfile (line 194), response (line 207), updatedProfile (line 213), SectionHeader (line 690), InfoRow (line 718), getInitials (line 757), parts (line 761), formatRole (line 785), formatDateTime (line 805), date (line 809), styles (line 828) |
| `screens/PromotionDemotion.tsx` | AcademicYear (line 23), AcademicYearResponse (line 31), PromotionStatus (line 38), Section (line 44), ClassDetails (line 49), PromotionStudent (line 56), PromotionStudentsResponse (line 81), BulkPromotionItem (line 107), BulkPromotionRequest (line 115), PromotionDemotionProps (line 121), getAcademicYearFromResponse (line 130), getAcademicYearsFromResponse (line 149), PromotionDemotion (line 172), currentAcademicYear (line 251), sourceAcademicYearId (line 256), academicYears (line 282), targetAcademicYearItems (line 287), hasValidSourceAcademicYear (line 301), hasValidTargetAcademicYear (line 306), students (line 360), sourceClasses (line 362), targetClasses (line 364), sourceClassItems (line 370), selectedSourceClass (line 379), sourceSectionItems (line 385), targetClassItems (line 399), selectedTargetClass (line 408), targetSectionItems (line 414), filteredStudents (line 450), allStudentsSelected (line 465), toggleSelectAll (line 471), newIds (line 485), toggleStudent (line 492), statusItems (line 507), handleSubmit (line 533), payload (line 592), item (line 598), response (line 615), message (line 630), isSelected (line 963), admissionNumber (line 966), className (line 971), sectionName (line 976), styles (line 1086) |
| `screens/SectionManagementScreen.tsx` | AcademicYear (line 41), SchoolClass (line 49), AvailableTeacher (line 56), ManagedSection (line 63), getErrorMessage (line 72), normalizeYears (line 75), values (line 77), normalizeClasses (line 93), values (line 95), SectionManagementScreen (line 109), navigation (line 111), colorScheme (line 113), isDark (line 114), palette (line 115), yearsQuery (line 157), years (line 164), years (line 172), selectedYear (line 178), classesQuery (line 180), classes (line 188), sectionsQuery (line 193), sections (line 199), sectionIds (line 202), studentCountsQuery (line 213), entries (line 217), response (line 220), count (line 221), section (line 227), getStudentCount (line 246), filteredSections (line 250), value (line 252), classNumber (line 255), displayName (line 256), sectionNameValue (line 257), teacher (line 258), matchesSearch (line 259), isAssigned (line 266), matchesFilter (line 268), assignedCount (line 276), studentCount (line 278), teachersQuery (line 282), availableTeachers (line 288), response (line 290), values (line 291), filteredTeachers (line 311), value (line 313), openTeacherModal (line 323), closeTeacherModal (line 337), assignTeacherMutation (line 347), message (line 360), removeTeacherMutation (line 369), message (line 382), deleteSectionMutation (line 391), message (line 402), confirmDeleteSection (line 408), submitTeacherAssignment (line 413), confirmRemoveTeacher (line 427), confirmed (line 431), createMutation (line 446), copyMutation (line 464), openCreate (line 484), confirmRemoveTeacherFor (line 491), submitCreate (line 495), name (line 497), duplicate (line 513), submitCopy (line 527), confirmed (line 541), selectedClass (line 562), styles (line 1261) |
| `screens/SplashScreen.tsx` | Props (line 23), SplashScreen (line 29), user (line 34), accessToken (line 38), hasHydrated (line 42) |
| `screens/StudentDetails.tsx` | StudentDetails (line 79), styles (line 81), route (line 82), navigation (line 90), isSmallScreen (line 104), isTablet (line 107), horizontalPadding (line 111), user (line 123), logout (line 128), showSnackbar (line 188), currentStudent (line 276), classNumber (line 289), error (line 303), onSiblingPress (line 325), sibling (line 336), onRefresh (line 366), onEditStudent (line 376), handleDeleteStudent (line 391), handleLogout (line 413), goToDashboard (line 436), gotoInvoice (line 442), renderTransaction (line 460), renderFeeRow (line 486), feeRows (line 519), renderProfileDropdown (line 558), renderNavbar (line 777), renderStudentHero (line 967), renderActions (line 1085), renderInformation (line 1161), renderFeeSummary (line 1231), renderCoupon (line 1361), coupon (line 1369), renderSiblings (line 1467), renderTransactions (line 1589), initialLoading (line 1715), renderInfoRow (line 2103), getInitials (line 2151), parts (line 2158), useStyles (line 2183) |
| `screens/StudentFeeHistory.tsx` | renderTransaction (line 36), StudentFeeHistory (line 46), styles (line 54), showSnackbar (line 71), onPress (line 86), transactions (line 125), renderItem (line 151), useStyles (line 233) |
| `screens/StudentRegistration.tsx` | StudentRegistration (line 26), navigation (line 28), styles (line 32), openNewStudentRegistration (line 38), openOldStudentRegistration (line 51), useStyles (line 127) |
| `screens/StudentRegistrationFormScreen.tsx` | RegistrationSection (line 81), RegistrationClass (line 86), RegistrationAcademicYear (line 99), RegistrationOptionsResponse (line 111), Props (line 122), getInitials (line 133), parts (line 140), getFirstName (line 158), getGreeting (line 171), hour (line 174), StudentRegistrationFormScreen (line 187), isSmallScreen (line 204), isTablet (line 207), horizontalPadding (line 211), logout (line 233), user (line 239), queryClient (line 250), ParentRelationship (line 268), StudentRegistrationFormFields (line 273), academicYears (line 303), initialAcademicYearId (line 313), selectedAcademicYear (line 364), availableClasses (line 376), selectedClassDetails (line 385), availableSections (line 397), currentYear (line 441), matchingYear (line 485), sectionExists (line 526), defaultValues (line 559), siblingsRef (line 691), showSnackbar (line 733), handleLogout (line 787), validateData (line 810), feeFields (line 1002), field (line 1025), sibling (line 1059), onSubmit (line 1086), valid (line 1090), fullStudent (line 1136), renderError (line 1249), selectedAcademicYearName (line 1278), selectedClassLabel (line 1282), selectedSectionLabel (line 1295), renderProfileDropdown (line 1309), renderNavbar (line 1539), renderForm (line 1761), styles (line 3045) |
| `screens/teacher/StudentAttendanceScreen.tsx` | AcademicYear (line 52), Student (line 60), AttendanceState (line 82), SectionItem (line 88), getErrorMessage (line 97), StudentAttendanceScreen (line 112), styles (line 114), showSnackbar (line 225), loadAcademicYear (line 253), response (line 260), years (line 268), currentYear (line 280), studentsQuery (line 333), response (line 355), loadedStudents (line 357), initialAttendance (line 360), loadStudents (line 397), markAttendanceMutation (line 438), updateStatus (line 455), updateRemark (line 480), markAllPresent (line 505), updated (line 508), summary (line 544), status (line 559), attendancePercentage (line 614), submitAttendance (line 634), payload (line 677), changeDate (line 742), current (line 746), renderStatus (line 785), selected (line 792), renderStudent (line 834), studentAttendance (line 843), status (line 847), remarkOpen (line 852), renderHeader (line 1026), renderFooter (line 1547), useStyles (line 1666) |
| `screens/teacher/TeacherAttendanceScreen.tsx` | ClassGroup (line 55), TeacherAttendanceScreen (line 67), styles (line 69), navigation (line 70), isDesktop (line 80), loadSections (line 130), response (line 141), classGroups (line 188), map (line 191), visibleGroups (line 252), handleRefresh (line 275), openAttendance (line 288), renderHeader (line 315), renderClass (line 596), or (line 1025), SummaryCard (line 1064), useStyles (line 1123) |
| `screens/teacher/TeacherDashboard.tsx` | TeacherTile (line 50), TeacherDashboard (line 67), styles (line 69), navigation (line 71), isSmallScreen (line 85), isTablet (line 88), isDesktop (line 92), horizontalPadding (line 95), user (line 106), logout (line 111), comingSoon (line 176), handleLogout (line 185), tiles (line 210), filteredTiles (line 485), renderQuickAccess (line 497), categories (line 499), isActive (line 521), loadDashboard (line 558), response (line 560), renderHeader (line 574), renderTile (line 922), renderProfileDropdown (line 969), StatCard (line 1279), getInitials (line 1359), parts (line 1367), getFirstName (line 1396), getGreeting (line 1414), hour (line 1416), useStyles (line 1435) |
| `screens/teacher/TeacherLeaveScreen.tsx` | LEAVE_TYPES (line 37), Filter (line 64), TeacherLeaveScreen (line 70), theme (line 74), loadLeaves (line 116), status (line 121), response (line 126), onRefresh (line 150), submitLeave (line 159), today (line 191), cancelRequest (line 213), confirmed (line 218), LeaveCard (line 581), LeaveStatus (line 665), Summary (line 696), getLeaveTypeLabel (line 726), formatApiDate (line 747), formatDisplayDate (line 755), styles (line 765) |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | RootStackParamList (line 50), Props (line 58), MarksOptionsResponse (line 68), MarksEntryResponse (line 76), StudentMark (line 84), MarkValue (line 110), getStudentKey (line 122), TeacherMarksEntryScreen (line 124), theme (line 128), loadOptions (line 194), response (line 200), classes (line 263), selectedClass (line 269), sections (line 289), subjects (line 311), section (line 313), exams (line 349), selected (line 351), classSections (line 379), loadEntry (line 489), response (line 505), initialMarks (line 513), onRefresh (line 563), updateMark (line 607), cleaned (line 619), parts (line 620), toggleAbsent (line 666), current (line 670), absent (line 672), markAllAbsent (line 708), confirmed (line 712), updated (line 722), clearAllMarks (line 744), confirmed (line 748), updated (line 758), validateMarks (line 780), maxMarks (line 784), current (line 792), numeric (line 834), saveDraft (line 886), payload (line 896), current (line 900), finalizeMarks (line 988), alreadyFinalized (line 992), confirmed (line 1005), payload (line 1019), current (line 1021), filteredStudents (line 1070), query (line 1074), statistics (line 1126), current (line 1158), total (line 1186), selectedSection (line 1222), selectedSubject (line 1230), selectedExam (line 1242), student (line 2084), current (line 2086), finalized (line 2098), Stat (line 2533), getInitials (line 2582), parts (line 2588), styles (line 2622) |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | RootStackParamList (line 33), Props (line 37), TeacherMyAttendanceScreen (line 42), theme (line 44), loadAttendance (line 64), onRefresh (line 93), changeMonth (line 112), date (line 116), next (line 122), monthTitle (line 130), summary (line 156), percentage (line 158), SummaryCard (line 467), StatusChip (line 502), AttendanceRow (line 549), getCurrentMonth (line 599), date (line 601), formatDisplayDate (line 607), date (line 614), getStatusIcon (line 624), styles (line 649) |
| `screens/teacher/TeacherMyClassesScreen.tsx` | TeacherSubject (line 51), TeacherSection (line 58), TeacherClass (line 76), TeacherMyClassesScreen (line 93), styles (line 95), navigation (line 97), isDesktop (line 107), loadClasses (line 165), response (line 188), sections (line 207), classMap (line 215), exists (line 281), groupedClasses (line 307), totalSections (line 358), totalStudents (line 361), totalSubjects (line 372), handleRefresh (line 436), filteredClasses (line 449), query (line 452), classText (line 466), sectionText (line 470), subjectText (line 480), openClass (line 518), section (line 526), renderHeader (line 547), renderClass (line 754), classTeacherSections (line 760), SummaryCard (line 1303), useStyles (line 1364) |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | FilterSection (line 42), TeacherMyStudentsScreen (line 52), navigation (line 56), loadStudents (line 107), response (line 121), classes (line 162), map (line 168), visibleSections (line 219), filteredStudents (line 246), query (line 253), matchesSearch (line 261), matchesClass (line 282), matchesSection (line 287), clearFilters (line 313), handleClassFilter (line 319), handleSectionFilter (line 338), openAttendanceHistory (line 356), handleRefresh (line 382), SummaryCard (line 851), styles (line 888) |
| `screens/teacher/TeacherProfileScreen.tsx` | TeacherProfileScreen (line 32), theme (line 36), loadProfile (line 57), response (line 62), onRefresh (line 94), response (line 98), startEditing (line 114), cancelEditing (line 122), saveProfile (line 130), response (line 142), InfoRow (line 571), getInitials (line 606), parts (line 608), formatDateTime (line 628), date (line 632), styles (line 645) |
| `screens/teacher/TeacherReportCardsScreen.tsx` | TeacherReportCardsScreen (line 9), route (line 10), academicYearId (line 11), theme (line 12), loadOptions (line 15), selectedExam (line 17), availableSections (line 18), loadPreview (line 20), onRefresh (line 22), exportPdf (line 23), completeCards (line 25), esc (line 27), logo (line 28), pages (line 29), html (line 37), printWindow (line 46), file (line 68), styles (line 112) |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | RouteParams (line 37), pad (line 49), formatDateForApi (line 52), formatDisplayDate (line 63), getStatusLabel (line 78), getNextStatus (line 103), TeacherSectionAttendanceScreen (line 134), navigation (line 137), route (line 140), dateString (line 225), loadAttendance (line 238), response (line 252), map (line 267), student (line 277), message (line 306), changeDate (line 341), confirmed (line 345), next (line 356), updateStatus (line 369), current (line 376), markAllPresent (line 407), updated (line 419), student (line 425), markAllHoliday (line 452), confirmed (line 458), updated (line 470), localSummary (line 490), students (line 493), student (line 505), status (line 508), saveAttendance (line 556), unmarked (line 564), confirmed (line 569), updated (line 580), payload (line 598), value (line 600), message (line 626), handleBack (line 643), confirmed (line 647), openStudentHistory (line 667), openRemarkEditor (line 696), renderStudent (line 708), status (line 716), styles (line 1533) |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | TeacherSubject (line 55), TeacherSection (line 62), TeacherMyClassesResponse (line 80), SectionDetailsRouteProp (line 102), TeacherSectionDetailsScreen (line 111), styles (line 113), navigation (line 114), route (line 121), isDesktop (line 132), validParams (line 173), loadSection (line 183), response (line 205), sections (line 208), foundSection (line 211), handleRefresh (line 276), subjects (line 287), openStudents (line 308), openAttendance (line 336), openSubjects (line 364), openTimetable (line 383), StatCard (line 1055), ActionCard (line 1111), InfoRow (line 1196), useStyles (line 1259) |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | RouteParams (line 48), TeacherSectionStudentsScreen (line 56), styles (line 60), navigation (line 62), route (line 69), isDesktop (line 82), loadStudents (line 145), response (line 159), handleRefresh (line 215), filteredStudents (line 229), query (line 232), renderStudent (line 275), initials (line 284), ListHeader (line 448), useStyles (line 867) |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | RouteParams (line 21), statusLabel (line 30), statusIcon (line 51), formatDate (line 70), date (line 72), TeacherStudentAttendanceHistoryScreen (line 85), navigation (line 87), route (line 88), loadHistory (line 101), response (line 105), onRefresh (line 129), student (line 162), summary (line 164), SummaryItem (line 339), styles (line 354) |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | AnyRecord (line 6), TeacherStudentPerformanceTrendsScreen (line 7), route (line 10), academicYearId (line 11), loadOptions (line 19), result (line 24), loadTrends (line 29), result (line 34), chosenClass (line 43), doExport (line 45), styles (line 105) |
| `screens/teacher/TeacherTimetableScreen.tsx` | DAYS (line 31), TeacherTimetableScreen (line 41), theme (line 45), loadTimetable (line 62), response (line 67), onRefresh (line 94), selectedDayData (line 103), entries (line 118), dayData (line 212), isSelected (line 217), isToday (line 220), TimetableCard (line 394), SummaryItem (line 492), getTodayDay (line 529), day (line 532), getShortDay (line 538), getFullDay (line 565), styles (line 578) |
| `screens/ThermalPrinter.native.ts` | DiscoveredPrinter (line 4) |
| `screens/ThermalPrinter.tsx` | DiscoveredPrinter (line 1) |
| `screens/ThermalPrinter.web.ts` | DiscoveredPrinter (line 1), Printer (line 4), usePrintersDiscovery (line 6) |
| `services/academicYearServices.ts` | CreateAcademicYearRequest (line 10), CreateAcademicYearResponse (line 17), SetCurrentAcademicYearResponse (line 32), PopulateAcademicYearRequest (line 47), PopulateAcademicYearResponse (line 53), endpoints (line 79), getAcademicYears (line 106), getCurrentAcademicYear (line 123), getAcademicYearById (line 140), createAcademicYear (line 162), setCurrentAcademicYear (line 182), populateAcademicYear (line 206), academicYearServices (line 226) |
| `services/adminAttendanceLeaveServices.ts` | AttendanceStatus (line 2), unwrap (line 8), adminAttendanceLeaveServices (line 13), formattedParams (line 21), response (line 27), formattedParams (line 36), response (line 42), response (line 48), response (line 65), response (line 76), response (line 89) |
| `services/adminServices.ts` | AdminDashboardData (line 1), AdminDashboardResponse (line 36), adminServices (line 41), response (line 44) |
| `services/attendanceServices.ts` | StudentAttendanceStatus (line 5), AttendanceStudent (line 16), StudentAttendanceSummary (line 36), TeacherAttendanceSummary (line 47), ClassAttendanceSummary (line 57), SectionAttendanceSummary (line 72), AttendanceDashboardResponse (line 89), getAttendanceDashboard (line 111), GetStudentsForAttendanceRequest (line 131), GetStudentsForAttendanceResponse (line 138), getStudentsForAttendance (line 146), StudentAttendanceItem (line 172), MarkStudentAttendanceRequest (line 178), MarkStudentAttendanceResponse (line 186), markStudentAttendance (line 193), attendanceServices (line 209) |
| `services/authServices.ts` | endpoints (line 13), signin (line 29), schoolCode (line 45), endpoint (line 48), requestPayload (line 75), response (line 102), result (line 108), updateTeacherStatus (line 137), response (line 142), Profile (line 153), AdminProfile (line 176), ProfileResponse (line 191), AdminProfileResponse (line 195), UpdateProfilePayload (line 199), getProfile (line 209), response (line 211), getPlatformAdminProfile (line 215), response (line 219), updateProfile (line 227), response (line 231), deleteUser (line 247), userServices (line 262) |
| `services/bulkImportExportServices.ts` | ImportModule (line 2), ExportModule (line 3), getBulkMetadata (line 4), validateBulkImport (line 5), form (line 6), commitBulkImport (line 11), downloadBulkExport (line 12), createIndividualStaff (line 14), getExportFilterOptions (line 16) |
| `services/bulkImportServices.ts` | BulkModule (line 2), ImportPreviewResponse (line 8), PreviewApiResponse (line 23), bulkImportServices (line 28), baseURL (line 40), persistedUserDetails (line 43), parsed (line 49), uploadURL (line 52), response (line 55), responseText (line 74), response (line 116) |
| `services/classServices.ts` | CopyClassesRequest (line 17), CopyClassesResponse (line 22), endpoints (line 58), getAllClasses (line 82), getClassesByAcademicYear (line 101), createClass (line 123), getClassDetails (line 141), editClassDetails (line 170), deleteClass (line 188), copyClassesToAcademicYear (line 206), classServices (line 224) |
| `services/client.ts` | AxiosRequestConfig (line 5), api (line 9), USER_STORE_KEY (line 21), StoredAuthState (line 23), RefreshResponse (line 28), ApiErrorResponse (line 32), RetryableRequestConfig (line 37), getAuthState (line 41), raw (line 43), parsed (line 48), saveAccessToken (line 54), raw (line 56), parsed (line 61), state (line 76), refreshAccessToken (line 96), state (line 104), refreshToken (line 105), response (line 115), newAccessToken (line 125), refreshError (line 141), status (line 142), originalRequest (line 173), status (line 175), data (line 177), tokenExpired (line 180), newAccessToken (line 196) |
| `services/confirmBridge.ts` | AlertType (line 1), AlertHandler (line 2), registerConfirmAlert (line 10), showGlobalAlert (line 22) |
| `services/couponServices.ts` | endpoints (line 4), getAllCoupons (line 9), createCoupon (line 14), coupon (line 16), couponServices (line 22) |
| `services/financeServices.ts` | FinanceStudent (line 1), getStudentForFeeCollection (line 34), response (line 38), financeServices (line 47) |
| `services/index.ts` | — |
| `services/parentResultsServices.ts` | getChildren (line 2), response (line 4), getStudentResults (line 7), response (line 9), parentResultsServices (line 12) |
| `services/parentServices.ts` | ParentChild (line 5), ParentProfile (line 35), ParentDashboardResponse (line 43), endpoints (line 55), getDashboard (line 76), response (line 79), getChildren (line 92), response (line 95), parentServices (line 111) |
| `services/performanceTrendExports.ts` | AnyRecord (line 5), ExportFormat (line 7), safe (line 8), csvCell (line 10), buildRows (line 11), summary (line 13), subjects (line 15), students (line 17), studentResults (line 19), sheets (line 26), fileBase (line 27), table (line 29), html (line 30), result (line 31), sections (line 36), uri (line 37), workbook (line 42), base64 (line 47), uri (line 48) |
| `services/platformAdminServices.ts` | platformAdminServices (line 2) |
| `services/principalExamServices.ts` | ExamAcademicYear (line 2), ExamRecord (line 9), ExamPayload (line 23), ExamUpdatePayload (line 32), getOptions (line 34), response (line 39), getExams (line 47), response (line 49), createExam (line 54), response (line 56), updateExam (line 59), response (line 64), setPublished (line 70), response (line 75), deleteExam (line 81), principalExamServices (line 85) |
| `services/principalExamSubjectServices.ts` | ExamSubjectExamOption (line 2), ExamSubjectClassOption (line 7), ExamSubjectSubjectOption (line 10), ExamSubjectRecord (line 13), ExamSubjectPayload (line 20), getOptions (line 24), response (line 26), getExamSubjects (line 29), response (line 30), createExamSubject (line 33), response (line 34), updateExamSubject (line 37), response (line 38), deleteExamSubject (line 41), principalExamSubjectServices (line 44) |
| `services/principalExamTimetableServices.ts` | ExamTimetableExamOption (line 2), ExamTimetableClassOption (line 7), ExamTimetableSubjectOption (line 10), ExamTimetableEntry (line 13), ExamTimetablePayload (line 20), getOptions (line 24), response (line 26), getEntries (line 29), response (line 30), createEntry (line 33), response (line 34), updateEntry (line 37), response (line 38), deleteEntry (line 41), principalExamTimetableServices (line 44) |
| `services/principalReportCardAnalyticsServices.ts` | AnalyticsOptions (line 2), ReportCardAnalytics (line 3), getOptions (line 4), getAnalytics (line 5), principalReportCardAnalyticsServices (line 6) |
| `services/principalReportCardServices.ts` | ReportCardOptions (line 2), ReportCardPreview (line 3), getOptions (line 4), getPreview (line 5), publish (line 6), principalReportCardServices (line 7) |
| `services/principalResultsServices.ts` | PrincipalResultsExam (line 2), getOptions (line 10), response (line 12), getExamResults (line 15), response (line 17), setPublished (line 20), response (line 22), principalResultsServices (line 25) |
| `services/principalServices.ts` | getTeachers (line 1), response (line 3), getParents (line 9), response (line 12), createTeacher (line 20), response (line 30), updateParentStatus (line 37), response (line 42), createAdmin (line 51), response (line 64), getAdmins (line 71), response (line 73), updateAdminStatus (line 80), response (line 86), getStudents (line 97), response (line 99), getClasses (line 104), response (line 106), PrincipalProfile (line 115), PrincipalProfileResponse (line 139), getMyProfile (line 143), response (line 145), updateMyProfile (line 151), response (line 157), principalServices (line 164) |
| `services/principalStudentPerformanceTrendServices.ts` | principalStudentPerformanceTrendServices (line 2), response (line 5), response (line 9) |
| `services/principalSubjectServices.ts` | SubjectClassOption (line 2), SubjectRecord (line 8), SubjectPayload (line 18), getClasses (line 25), response (line 27), getSubjects (line 30), response (line 35), createSubject (line 38), response (line 40), updateSubject (line 43), response (line 48), deleteSubject (line 51), principalSubjectServices (line 55) |
| `services/principalTimetableServices.ts` | TimetableDay (line 2), TimetableClassOption (line 11), TimetableTeacherOption (line 19), TeacherSubjectOption (line 27), TimetableEntry (line 34), TimetableOptionsResponse (line 57), TimetableEntriesResponse (line 70), TimetableEntryPayload (line 76), getErrorMessage (line 88), getTimetableOptions (line 91), response (line 94), getTimetable (line 102), response (line 108), createEntry (line 116), response (line 119), updateEntry (line 125), response (line 131), deleteEntry (line 137) |
| `services/reportServices.ts` | PendingDuesStudent (line 13), PendingDuesClassSummary (line 54), PendingDuesResponse (line 63), endpoints (line 91), getPercUnpaidStudents (line 111), getPendingDues (line 137), params (line 146), getMonthOrDateReport (line 178), getStudentMonthOrDateReport (line 196), reportServices (line 214) |
| `services/sectionServices.ts` | SectionTeacher (line 5), Section (line 15), ClassWithSections (line 25), GetSectionsByClassResponse (line 32), CopySectionsRequest (line 41), CopiedSection (line 46), SkippedSection (line 52), CopySectionsResponse (line 57), AssignClassTeacherRequest (line 77), AssignedSection (line 82), AssignClassTeacherResponse (line 90), RemoveClassTeacherRequest (line 99), RemoveClassTeacherResponse (line 103), ClassTeacherAssignmentSection (line 108), GetClassTeacherAssignmentsResponse (line 113), CreateSectionRequest (line 120), CreateSectionResponse (line 126), AvailableClassTeacher (line 151), GetAvailableClassTeachersResponse (line 170), endpoints (line 178), getSectionsByClass (line 211), getClassTeacherAssignments (line 228), copySectionsToAcademicYear (line 250), assignClassTeacher (line 267), createSection (line 280), deleteSection (line 294), removeClassTeacher (line 315), getAvailableClassTeachers (line 333), GetStudentsBySectionResponse (line 344), getStudentsBySection (line 367), sectionServices (line 390) |
| `services/sessionBridge.ts` | SessionExpiredHandler (line 1), registerSessionExpiredHandler (line 5), handleSessionExpired (line 17) |
| `services/studentServices.ts` | endpoints (line 16), getStudentById (line 59), getRegistrationOptions (line 78), createStudent (line 95), siblings (line 106), reqPayload (line 110), getStudentByCoupon (line 217), editStudent (line 235), reqPayload (line 239), getClassStudentCounts (line 338), PromotionStatus (line 356), PromotionSection (line 363), PromotionTargetClass (line 368), PromotionStudentResponse (line 375), PromotionStudentsResponse (line 414), BulkPromotionItem (line 449), BulkPromotionRequest (line 459), BulkPromotionResponse (line 465), GetPromotionStudentsParams (line 474), getPromotionStudents (line 480), processBulkStudentPromotion (line 499), promoteDemoteBulk (line 511), promoteDemote (line 526), getStudentsByClass (line 544), studentServices (line 574) |
| `services/teacherReportCardServices.ts` | TeacherReportCardOptions (line 2), TeacherReportCardPreview (line 3), getOptions (line 4), getPreview (line 5), teacherReportCardServices (line 6) |
| `services/teacherServices.ts` | TeacherSubject (line 5), TeacherSection (line 12), TeacherAcademicYear (line 30), GetTeacherAssignedSectionsResponse (line 37), TeacherAttendanceStatus (line 59), TeacherSectionAttendanceStudent (line 67), TeacherSectionAttendanceResponse (line 94), getSectionAttendance (line 129), response (line 136), saveSectionAttendance (line 148), response (line 158), endpoints (line 174), TeacherSectionStudent (line 179), TeacherStudentAttendanceHistoryItem (line 206), TeacherStudentAttendanceHistoryResponse (line 215), TeacherSectionStudentsResponse (line 256), getMyClasses (line 284), getSectionStudents (line 304), response (line 307), getStudentAttendanceHistory (line 318), response (line 323), TeacherMyStudent (line 335), TeacherMyStudentsSection (line 368), TeacherMyStudentsResponse (line 379), getMyStudents (line 398), response (line 400), TeacherMarksSubject (line 406), TeacherMarksSection (line 414), TeacherMarksClass (line 420), TeacherMarksExam (line 427), TeacherMarksOptionsResponse (line 455), TeacherMarksEntryStudent (line 467), TeacherMarksEntryResponse (line 483), getTeacherMarksOptions (line 537), response (line 541), getTeacherMarksEntry (line 548), response (line 555), saveTeacherMarks (line 569), response (line 589), TeacherMyAttendanceStatus (line 597), TeacherMyAttendanceRecord (line 604), TeacherMyAttendanceResponse (line 613), TeacherMyAttendanceTodayResponse (line 637), getMyAttendance (line 643), response (line 649), getMyAttendanceToday (line 658), response (line 661), TeacherLeaveType (line 667), TeacherLeaveStatus (line 674), TeacherLeaveRequest (line 679), TeacherLeaveResponse (line 695), getMyLeaves (line 706), response (line 711), applyLeave (line 720), response (line 727), cancelLeave (line 734), response (line 736), TeacherProfile (line 742), TeacherProfileResponse (line 767), getMyProfile (line 771), response (line 773), updateMyProfile (line 779), response (line 785), TeacherTimetableDay (line 792), TeacherTimetableEntry (line 801), TeacherTimetableDayData (line 829), TeacherTimetableResponse (line 834), getMyTimetable (line 849), response (line 853), TeacherAssignedSection (line 859), TeacherAssignedSectionsResponse (line 881), getAssignedSections (line 894), response (line 896), teacherServices (line 902) |
| `services/teacherStudentPerformanceTrendServices.ts` | teacherStudentPerformanceTrendServices (line 2), response (line 5), response (line 9) |
| `services/teacherSubjectMappingServices.ts` | MappingTeacher (line 17), MappingSubject (line 26), MappingSection (line 33), MappingClass (line 38), MappingOptionsResponse (line 46), TeacherSubjectMapping (line 51), AcademicYearOption (line 81), AssignTeacherSubjectPayload (line 89), getTeachersForMapping (line 96), response (line 98), getAcademicYears (line 101), response (line 103), getSubjectsForMapping (line 106), response (line 110), getMappings (line 115), response (line 119), assignTeacherSubject (line 124), response (line 128), deleteMapping (line 131), response (line 133), teacherSubjectMappingServices (line 136) |
| `services/txnServices.ts` | endpoints (line 15), recordTxn (line 25), response (line 29), getStudentTxns (line 41), response (line 45), getTotalTxnAmount (line 57), response (line 61), txnServices (line 73) |
| `services/userServices.ts` | — |
| `storage.ts` | zustandStorage (line 3), value (line 10) |
| `store/index.ts` | — |
| `store/useUserStore.ts` | StoredUser (line 9), LoginResponse (line 28), UserStore (line 52), useUserStore (line 77), user (line 97), accessTokenFetchedAt (line 116) |
| `styles/createPrincipal.styles.ts` | createPrincipalStyles (line 3) |
| `styles/dashboard.styles.ts` | dashboardStyles (line 3) |
| `styles/index.ts` | — |
| `styles/platformSchool.styles.ts` | platformSchoolStyles (line 3) |
| `styles/platformSchools.styles.ts` | platformSchoolsStyles (line 3) |
| `styles/principal.styles.ts` | principalCreateAdminStyles (line 3), principalCreateTeacherStyles (line 68), principalAdminDetailsStyles (line 112), principalParentDetailsStyles (line 143), principalTeacherDetailsStyles (line 179) |
| `theme/colors.ts` | Colors (line 1) |
| `theme/commonStyles.ts` | CommonStyles (line 6) |
| `theme/index.ts` | — |
| `theme/makeStyles.ts` | makeStyles (line 2), styles (line 11) |
| `theme/metrics.ts` | BASE_METRIC (line 1), Metrics (line 2) |
| `theme/typography.ts` | APP_FONT_FAMILY (line 10), base (line 11), Typography (line 15) |
| `types/authApiTypes.ts` | SignupRequest (line 3), SignupResponse (line 12), SigninRequest (line 13), DeleteUserRequest (line 15), DeleteUserResponse (line 18) |
| `types/classApiTypes.ts` | GetAllClassesResponse (line 3), CreateClassRequest (line 7), CreateClassResponse (line 9), GetClassResponse (line 10), EditClassRequest (line 12), EditClassResponse (line 14), DeleteClassRequest (line 15), DeleteClassResponse (line 17) |
| `types/commonApiTypes.ts` | CommonResponse (line 1) |
| `types/couponApiTypes.ts` | GetAllCouponsResponse (line 2), CreateCouponRequest (line 4) |
| `types/entityTypes.ts` | SchoolUserRole (line 6), PlatformAdminRole (line 13), AcademicYear (line 17), GetAcademicYearsResponse (line 25), SchoolUser (line 29), SigninRequest (line 44), SigninResponse (line 51), PlatformAdminSigninRequest (line 62), PlatformAdminSigninResponse (line 67), Class (line 77), CouponStatus (line 86), Coupon (line 91), Sibling (line 99), Student (line 104), PaymentMode (line 127), AmountDetails (line 132), Transaction (line 141), CreateSchoolRequest (line 152), CreatePrincipalRequest (line 171), DeleteUserRequest (line 183), DeleteUserResponse (line 186) |
| `types/index.ts` | ArrayElement (line 9) |
| `types/reportApiTypes.ts` | GetPercUnpaidStudentRequest (line 3), GetPercUnpaidStudentResponse (line 5), GetMonthOrDateReportRequest (line 10), GetMonthOrDateReportResponse (line 17), GetStudentMonthOrDateReportRequest (line 18), GetStudentMonthOrDateReportResponse (line 25), PendingDueStudent (line 27), PendingDuesStudent (line 78), PendingDuesClassSummary (line 118), GetPendingDuesResponse (line 126), PendingDuesResponse (line 140) |
| `types/screenTypes.ts` | RootStackScreenNames (line 3), ParentChild (line 128), RootStackParamList (line 147), Screen (line 383) |
| `types/studentApiTypes.ts` | GetStudentRequest (line 3), GetStudentResponse (line 5), CreateStudentRequest (line 6), CreateStudentResponse (line 28), CreateStudentFormFields (line 29), GetStudentByCouponRequest (line 39), EditStudentRequest (line 41), EditStudentResponse (line 52), ClassStudentCountsResponse (line 53), PromoteDemoteRequest (line 57), PromoteDemoteResponse (line 59), StudentRegistrationSection (line 60), StudentRegistrationClass (line 65), StudentRegistrationAcademicYear (line 78), StudentRegistrationOptionsResponse (line 88), PromotionStatus (line 95), BulkPromotionItem (line 102), BulkPromotionRequest (line 110), BulkPromotionResponse (line 116) |
| `types/txnApiTypes.ts` | StudentTxnsRequest (line 10), StudentTxnsResponse (line 12), GetTotalTxnAmountRequest (line 13), GetTotalTxnAmountResponse (line 15), RecordTxnResponse (line 16), RecordTxnRequest (line 51) |
| `types/userApiTypes.ts` | GetAllUsersResponse (line 3), DeleteUserRequest (line 5), DeleteUserResponse (line 7) |
| `utils/apiUtils.ts` | throwApiError (line 1) |
| `utils/dateUtils.ts` | getDateRange (line 2), currDate (line 7), range (line 9), getDateRangeFromStartOf (line 16), currDate (line 18), firstDayOfMonth (line 19), diff (line 20) |
| `utils/index.ts` | — |
| `utils/numberUtils.ts` | formatToIndianAmount (line 1), otherNumbers (line 7), res (line 9) |
| `utils/stringUtils.ts` | isEmailValid (line 1), isNonEmptyAlphabets (line 4), isNonEmptyNumerals (line 8), isNonEmptyDecimalNumber (line 12), isNonEmptyAlphaNumerals (line 16), isNonEmptyAlphabetsWithSpace (line 20), isAadhaarValid (line 24), isValidDate (line 28), isValidPhoneNo (line 34) |
| `utils/studentUtils.ts` | getTotalFee (line 2), tuitionFee (line 4), textBookFee (line 7), noteBookFee (line 11), tieAmount (line 15), diaryAmount (line 17), beltAmount (line 19) |
| `utils/userUtils.ts` | getCurrentUser (line 8), user (line 10), isPrincipal (line 22), isAdmin (line 28), isTeacher (line 37), isParent (line 43), isSchoolUser (line 53) |

### Local module relations

Each row means the source file imports or requires the target file. This is a structural dependency map, not a claim that every imported symbol is executed on every path.

| Source | Target | First reference |
|---|---|---|
| `App.tsx` | `services/sessionBridge.ts` | line 3 |
| `App.tsx` | `components/ConfirmProvider.tsx` | line 58 |
| `App.tsx` | `theme/index.ts` | line 71 |
| `App.tsx` | `components/ModuleNavigationBar.tsx` | line 79 |
| `App.tsx` | `types/index.ts` | line 83 |
| `App.tsx` | `screens/LoginScreen.tsx` | line 93 |
| `App.tsx` | `screens/HomeScreen.tsx` | line 95 |
| `App.tsx` | `screens/SplashScreen.tsx` | line 97 |
| `App.tsx` | `screens/principal/PrincipalSubjectManagementScreen.tsx` | line 99 |
| `App.tsx` | `screens/admin/AdminFeatureMenuScreen.tsx` | line 101 |
| `App.tsx` | `screens/admin/AdminStudentManagement.tsx` | line 103 |
| `App.tsx` | `screens/admin/AdminStudentRegistration.tsx` | line 105 |
| `App.tsx` | `screens/admin/AdminStudentEdit.tsx` | line 107 |
| `App.tsx` | `screens/admin/AdminStudentDetails.tsx` | line 109 |
| `App.tsx` | `screens/admin/BulkImportScreen.tsx` | line 113 |
| `App.tsx` | `screens/admin/AdminFinanceManagement.tsx` | line 117 |
| `App.tsx` | `screens/admin/AdminStaffManagement.tsx` | line 119 |
| `App.tsx` | `screens/admin/AdminAttendanceCalendar.tsx` | line 121 |
| `App.tsx` | `screens/admin/AdminCommunication.tsx` | line 123 |
| `App.tsx` | `screens/admin/AdminSchoolSettings.tsx` | line 125 |
| `App.tsx` | `screens/admin/AdminReports.tsx` | line 127 |
| `App.tsx` | `screens/platform/AdminProfileScreen.tsx` | line 131 |
| `App.tsx` | `screens/StudentDetails.tsx` | line 135 |
| `App.tsx` | `screens/admin/AdminDashboard.tsx` | line 138 |
| `App.tsx` | `screens/teacher/TeacherDashboard.tsx` | line 140 |
| `App.tsx` | `screens/parent/ParentDashboard.tsx` | line 142 |
| `App.tsx` | `screens/platform/PlatformSchoolsScreen.tsx` | line 144 |
| `App.tsx` | `screens/platform/PlatformAdminDashboard.tsx` | line 146 |
| `App.tsx` | `screens/platform/CreateSchoolScreen.tsx` | line 148 |
| `App.tsx` | `screens/platform/CreatePrincipalScreen.tsx` | line 150 |
| `App.tsx` | `screens/principal/PrincipalDefaultersScreen.tsx` | line 151 |
| `App.tsx` | `screens/principal/PrincipalStudentsScreen.tsx` | line 152 |
| `App.tsx` | `screens/platform/PlatformAdminSchoolDetails.tsx` | line 160 |
| `App.tsx` | `screens/principal/PrincipalTeachersScreen.tsx` | line 166 |
| `App.tsx` | `screens/principal/PrincipalParentsScreen.tsx` | line 174 |
| `App.tsx` | `screens/principal/PrincipalClassesScreen.tsx` | line 182 |
| `App.tsx` | `screens/principal/PrincipalClassStudentsScreen.tsx` | line 190 |
| `App.tsx` | `screens/principal/PrincipalFinanceScreen.tsx` | line 198 |
| `App.tsx` | `screens/ProfileScreen.tsx` | line 204 |
| `App.tsx` | `screens/principal/PrincipalAcademicsScreen.tsx` | line 206 |
| `App.tsx` | `screens/principal/PrincipalDashboard.tsx` | line 214 |
| `App.tsx` | `screens/StudentRegistrationFormScreen.tsx` | line 218 |
| `App.tsx` | `screens/EditStudentScreen.tsx` | line 220 |
| `App.tsx` | `screens/OldStudentRegistrationFormScreen.tsx` | line 222 |
| `App.tsx` | `screens/principal/PrincipalCreateTeacherScreen.tsx` | line 224 |
| `App.tsx` | `screens/principal/PrincipalTeacherDetailsScreen.tsx` | line 226 |
| `App.tsx` | `screens/parent/ParentChildDetailsScreen.tsx` | line 228 |
| `App.tsx` | `screens/principal/PrincipalParentDetailsScreen.tsx` | line 230 |
| `App.tsx` | `screens/principal/PrincipalCreateAdminScreen.tsx` | line 232 |
| `App.tsx` | `screens/principal/PrincipalAdminsScreen.tsx` | line 234 |
| `App.tsx` | `screens/principal/AdminDetailsScreen.tsx` | line 236 |
| `App.tsx` | `screens/principal/PrincipalCollectFeeScreen.tsx` | line 238 |
| `App.tsx` | `screens/Invoice.tsx` | line 240 |
| `App.tsx` | `screens/principal/PrincipalPendingDuesScreen.tsx` | line 242 |
| `App.tsx` | `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | line 244 |
| `App.tsx` | `screens/principal/ClassDetailsScreen.tsx` | line 246 |
| `App.tsx` | `screens/principal/AcademicYearManagementScreen.tsx` | line 248 |
| `App.tsx` | `screens/principal/ClassManagementScreen.tsx` | line 250 |
| `App.tsx` | `screens/principal/PrincipalClassTeachersScreen.tsx` | line 252 |
| `App.tsx` | `screens/teacher/TeacherMyClassesScreen.tsx` | line 254 |
| `App.tsx` | `screens/teacher/TeacherSectionDetailsScreen.tsx` | line 256 |
| `App.tsx` | `screens/teacher/TeacherSectionStudentsScreen.tsx` | line 258 |
| `App.tsx` | `screens/teacher/TeacherSectionAttendanceScreen.tsx` | line 260 |
| `App.tsx` | `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | line 262 |
| `App.tsx` | `screens/teacher/TeacherMyStudentsScreen.tsx` | line 264 |
| `App.tsx` | `screens/teacher/TeacherMarksEntryScreen.tsx` | line 266 |
| `App.tsx` | `screens/teacher/TeacherMyAttendanceScreen.tsx` | line 268 |
| `App.tsx` | `screens/teacher/TeacherLeaveScreen.tsx` | line 270 |
| `App.tsx` | `screens/teacher/TeacherProfileScreen.tsx` | line 272 |
| `App.tsx` | `screens/teacher/TeacherTimetableScreen.tsx` | line 274 |
| `App.tsx` | `screens/teacher/TeacherAttendanceScreen.tsx` | line 276 |
| `App.tsx` | `screens/admin/AdminLeaveApprovals.tsx` | line 280 |
| `App.tsx` | `screens/admin/AdminTeacherAttendance.tsx` | line 282 |
| `App.tsx` | `screens/index.ts` | line 284 |
| `App.tsx` | `screens/SectionManagementScreen.tsx` | line 286 |
| `App.tsx` | `screens/principal/PrincipalTimetableManagementScreen.tsx` | line 288 |
| `App.tsx` | `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | line 290 |
| `App.tsx` | `screens/principal/ExamSetupScreen.tsx` | line 292 |
| `App.tsx` | `screens/principal/ExamSubjectsScreen.tsx` | line 294 |
| `App.tsx` | `screens/principal/ExamTimetableScreen.tsx` | line 296 |
| `App.tsx` | `screens/principal/PrincipalResultsScreen.tsx` | line 300 |
| `App.tsx` | `screens/parent/ParentResultsScreen.tsx` | line 302 |
| `App.tsx` | `screens/principal/PrincipalReportCardsScreen.tsx` | line 304 |
| `App.tsx` | `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | line 306 |
| `App.tsx` | `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | line 308 |
| `App.tsx` | `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | line 310 |
| `App.tsx` | `screens/teacher/TeacherReportCardsScreen.tsx` | line 312 |
| `App.tsx` | `screens/principal/BulkImportExportScreen.tsx` | line 314 |
| `components/AttendanceLeavePrimitives.tsx` | `theme/index.ts` | line 3 |
| `components/ClassList.tsx` | `services/index.ts` | line 8 |
| `components/ClassList.tsx` | `theme/index.ts` | line 9 |
| `components/ConfirmProvider.tsx` | `services/confirmBridge.ts` | line 20 |
| `components/DashboardNavTiles.tsx` | `theme/index.ts` | line 14 |
| `components/DashboardNavTiles.tsx` | `types/index.ts` | line 20 |
| `components/DashboardNavTiles.tsx` | `components/icon/index.ts` | line 24 |
| `components/DashboardNavTiles.tsx` | `store/index.ts` | line 31 |
| `components/DashboardPaymentTracker.tsx` | `theme/index.ts` | line 4 |
| `components/DashboardPaymentTracker.tsx` | `utils/index.ts` | line 5 |
| `components/header/HeaderLeftDefault.tsx` | `theme/index.ts` | line 3 |
| `components/header/HeaderLeftDefault.tsx` | `components/icon/index.ts` | line 4 |
| `components/icon/icon.tsx` | `components/icon/iconTypes.ts` | line 19 |
| `components/ModuleNavigationBar.tsx` | `theme/index.ts` | line 12 |
| `components/ModuleNavigationBar.tsx` | `types/index.ts` | line 13 |
| `components/ModuleNavigationBar.tsx` | `navigation/modules.ts` | line 14 |
| `components/ModuleNavigationBar.tsx` | `store/index.ts` | line 15 |
| `components/Page.tsx` | `theme/index.ts` | line 3 |
| `components/Page.tsx` | `assets/bookLoader.json` | line 22 |
| `components/Page.tsx` | `assets/error.json` | line 40 |
| `components/PaymentForm.tsx` | `theme/index.ts` | line 5 |
| `components/PaymentForm.tsx` | `types/index.ts` | line 6 |
| `components/SiblingsForm.tsx` | `theme/index.ts` | line 4 |
| `components/SiblingsForm.tsx` | `types/index.ts` | line 5 |
| `components/SiblingsForm.tsx` | `components/icon/index.ts` | line 6 |
| `components/StudentDetailsCard.tsx` | `theme/index.ts` | line 6 |
| `components/StudentDetailsCard.tsx` | `types/index.ts` | line 7 |
| `components/StudentDetailsCard.tsx` | `utils/index.ts` | line 8 |
| `components/StudentDetailsCard.tsx` | `utils/studentUtils.ts` | line 9 |
| `components/StudentDetailsCard.tsx` | `components/icon/index.ts` | line 10 |
| `components/StudentList.tsx` | `theme/index.ts` | line 10 |
| `components/TransactionItem.tsx` | `theme/index.ts` | line 5 |
| `components/TransactionItem.tsx` | `types/index.ts` | line 7 |
| `components/TransactionItem.tsx` | `utils/index.ts` | line 12 |
| `components/TransactionItem.tsx` | `components/icon/index.ts` | line 13 |
| `index.js` | `App.tsx` | line 3 |
| `navigation/modules.ts` | `types/index.ts` | line 1 |
| `navigation/screens.ts` | `screens/index.ts` | line 1 |
| `navigation/screens.ts` | `types/index.ts` | line 14 |
| `navigation/screens.ts` | `screens/HomeScreen.tsx` | line 15 |
| `navigation/screens.ts` | `screens/principal/PrincipalAcademicsScreen.tsx` | line 17 |
| `navigation/screens.ts` | `screens/principal/PrincipalStudentsScreen.tsx` | line 19 |
| `navigation/screens.ts` | `screens/principal/PrincipalTeachersScreen.tsx` | line 20 |
| `navigation/screens.ts` | `screens/principal/PrincipalParentsScreen.tsx` | line 21 |
| `navigation/screens.ts` | `screens/principal/PrincipalClassesScreen.tsx` | line 22 |
| `navigation/screens.ts` | `screens/principal/PrincipalClassStudentsScreen.tsx` | line 23 |
| `navigation/screens.ts` | `screens/principal/PrincipalFinanceScreen.tsx` | line 24 |
| `screens/admin/admin.styles.ts` | `theme/index.ts` | line 2 |
| `screens/admin/AdminAttendanceCalendar.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminCommunication.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminDashboard.tsx` | `services/adminServices.ts` | line 19 |
| `screens/admin/AdminDashboard.tsx` | `types/index.ts` | line 20 |
| `screens/admin/AdminDashboard.tsx` | `screens/admin/DashboardModuleCard.tsx` | line 21 |
| `screens/admin/AdminDashboard.tsx` | `navigation/modules.ts` | line 22 |
| `screens/admin/AdminFeatureCard.tsx` | `theme/index.ts` | line 3 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `types/index.ts` | line 11 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `navigation/modules.ts` | line 12 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `theme/index.ts` | line 13 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `screens/admin/AdminFeatureCard.tsx` | line 14 |
| `screens/admin/AdminFinanceManagement.tsx` | `screens/admin/admin.styles.ts` | line 3 |
| `screens/admin/AdminLeaveApprovals.tsx` | `theme/index.ts` | line 3 |
| `screens/admin/AdminLeaveApprovals.tsx` | `services/adminAttendanceLeaveServices.ts` | line 4 |
| `screens/admin/AdminLeaveApprovals.tsx` | `components/AttendanceLeavePrimitives.tsx` | line 5 |
| `screens/admin/AdminLeaveApprovals.tsx` | `components/ConfirmProvider.tsx` | line 6 |
| `screens/admin/AdminModulePlaceholder.tsx` | `screens/admin/admin.styles.ts` | line 3 |
| `screens/admin/AdminReports.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminSchoolSettings.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminStaffManagement.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminStudentDetails.tsx` | `types/index.ts` | line 10 |
| `screens/admin/AdminStudentDetails.tsx` | `theme/index.ts` | line 11 |
| `screens/admin/AdminStudentDetails.tsx` | `services/studentServices.ts` | line 12 |
| `screens/admin/AdminStudentDetails.tsx` | `screens/admin/admin.styles.ts` | line 13 |
| `screens/admin/AdminStudentEdit.tsx` | `components/ConfirmProvider.tsx` | line 11 |
| `screens/admin/AdminStudentEdit.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentEdit.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentEdit.tsx` | `services/studentServices.ts` | line 15 |
| `screens/admin/AdminStudentEdit.tsx` | `screens/admin/admin.styles.ts` | line 16 |
| `screens/admin/AdminStudentManagement.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentManagement.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentManagement.tsx` | `services/studentServices.ts` | line 15 |
| `screens/admin/AdminStudentManagement.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/admin/AdminStudentRegistration.tsx` | `components/ConfirmProvider.tsx` | line 12 |
| `screens/admin/AdminStudentRegistration.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentRegistration.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentRegistration.tsx` | `services/studentServices.ts` | line 15 |
| `screens/admin/AdminStudentRegistration.tsx` | `screens/admin/admin.styles.ts` | line 16 |
| `screens/admin/AdminTeacherAttendance.tsx` | `services/index.ts` | line 30 |
| `screens/admin/BulkImportScreen.tsx` | `theme/colors.ts` | line 5 |
| `screens/admin/BulkImportScreen.tsx` | `services/bulkImportServices.ts` | line 6 |
| `screens/admin/BulkImportScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/CouponListScreen.tsx` | `components/index.ts` | line 17 |
| `screens/CouponListScreen.tsx` | `theme/index.ts` | line 19 |
| `screens/CouponListScreen.tsx` | `utils/index.ts` | line 26 |
| `screens/CouponListScreen.tsx` | `services/index.ts` | line 28 |
| `screens/CouponListScreen.tsx` | `types/index.ts` | line 30 |
| `screens/CouponListScreen.tsx` | `services/studentServices.ts` | line 41 |
| `screens/CreateCouponScreen.tsx` | `components/index.ts` | line 5 |
| `screens/CreateCouponScreen.tsx` | `services/index.ts` | line 6 |
| `screens/CreateCouponScreen.tsx` | `theme/index.ts` | line 7 |
| `screens/CreateCouponScreen.tsx` | `types/index.ts` | line 8 |
| `screens/EditStudentScreen.tsx` | `types/index.ts` | line 41 |
| `screens/EditStudentScreen.tsx` | `theme/index.ts` | line 48 |
| `screens/EditStudentScreen.tsx` | `services/studentServices.ts` | line 54 |
| `screens/EditStudentScreen.tsx` | `utils/index.ts` | line 58 |
| `screens/EditStudentScreen.tsx` | `store/index.ts` | line 67 |
| `screens/EditStudentScreen.tsx` | `components/ConfirmProvider.tsx` | line 70 |
| `screens/HomeScreen.tsx` | `store/index.ts` | line 13 |
| `screens/HomeScreen.tsx` | `types/index.ts` | line 17 |
| `screens/Invoice.tsx` | `theme/index.ts` | line 11 |
| `screens/Invoice.tsx` | `types/index.ts` | line 12 |
| `screens/Invoice.tsx` | `utils/index.ts` | line 13 |
| `screens/LoginScreen.tsx` | `theme/index.ts` | line 9 |
| `screens/LoginScreen.tsx` | `types/index.ts` | line 21 |
| `screens/LoginScreen.tsx` | `hooks/index.ts` | line 31 |
| `screens/LoginScreen.tsx` | `services/index.ts` | line 35 |
| `screens/LoginScreen.tsx` | `utils/index.ts` | line 37 |
| `screens/LoginScreen.tsx` | `store/index.ts` | line 39 |
| `screens/LoginScreen.tsx` | `components/ConfirmProvider.tsx` | line 40 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `components/index.ts` | line 20 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `services/studentServices.ts` | line 24 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `theme/index.ts` | line 28 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `types/index.ts` | line 34 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `components/ConfirmProvider.tsx` | line 39 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `theme/index.ts` | line 29 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `types/screenTypes.ts` | line 34 |
| `screens/parent/ParentDashboard.tsx` | `types/index.ts` | line 29 |
| `screens/parent/ParentDashboard.tsx` | `theme/index.ts` | line 34 |
| `screens/parent/ParentDashboard.tsx` | `services/parentServices.ts` | line 39 |
| `screens/parent/ParentResultsScreen.tsx` | `components/ConfirmProvider.tsx` | line 4 |
| `screens/parent/ParentResultsScreen.tsx` | `services/parentResultsServices.ts` | line 5 |
| `screens/platform/AdminProfileScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/platform/AdminProfileScreen.tsx` | `services/authServices.ts` | line 29 |
| `screens/platform/CreatePrincipalScreen.tsx` | `styles/index.ts` | line 6 |
| `screens/platform/CreatePrincipalScreen.tsx` | `components/ConfirmProvider.tsx` | line 8 |
| `screens/platform/CreatePrincipalScreen.tsx` | `types/index.ts` | line 39 |
| `screens/platform/CreatePrincipalScreen.tsx` | `services/platformAdminServices.ts` | line 44 |
| `screens/platform/CreateSchoolScreen.styles.ts` | `theme/colors.ts` | line 3 |
| `screens/platform/CreateSchoolScreen.styles.ts` | `theme/metrics.ts` | line 4 |
| `screens/platform/CreateSchoolScreen.tsx` | `types/index.ts` | line 32 |
| `screens/platform/CreateSchoolScreen.tsx` | `services/platformAdminServices.ts` | line 37 |
| `screens/platform/CreateSchoolScreen.tsx` | `screens/platform/CreateSchoolScreen.styles.ts` | line 41 |
| `screens/platform/CreateSchoolScreen.tsx` | `components/ConfirmProvider.tsx` | line 44 |
| `screens/platform/PlatformAdminDashboard.tsx` | `styles/index.ts` | line 8 |
| `screens/platform/PlatformAdminDashboard.tsx` | `components/index.ts` | line 42 |
| `screens/platform/PlatformAdminDashboard.tsx` | `theme/index.ts` | line 44 |
| `screens/platform/PlatformAdminDashboard.tsx` | `types/index.ts` | line 49 |
| `screens/platform/PlatformAdminDashboard.tsx` | `services/platformAdminServices.ts` | line 54 |
| `screens/platform/PlatformAdminDashboard.tsx` | `store/index.ts` | line 58 |
| `screens/platform/PlatformAdminDashboard.tsx` | `screens/admin/DashboardModuleCard.tsx` | line 59 |
| `screens/platform/PlatformAdminDashboard.tsx` | `components/ConfirmProvider.tsx` | line 60 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `styles/index.ts` | line 6 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `components/ConfirmProvider.tsx` | line 20 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `types/index.ts` | line 46 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `services/platformAdminServices.ts` | line 51 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `theme/index.ts` | line 55 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `components/index.ts` | line 32 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `services/platformAdminServices.ts` | line 36 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `theme/index.ts` | line 40 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `styles/platformSchools.styles.ts` | line 44 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `types/index.ts` | line 46 |
| `screens/principal/AcademicYearManagementScreen.tsx` | `services/index.ts` | line 37 |
| `screens/principal/AcademicYearManagementScreen.tsx` | `theme/index.ts` | line 41 |
| `screens/principal/AdminDetailsScreen.tsx` | `services/index.ts` | line 34 |
| `screens/principal/AdminDetailsScreen.tsx` | `theme/index.ts` | line 38 |
| `screens/principal/AdminDetailsScreen.tsx` | `types/index.ts` | line 43 |
| `screens/principal/BulkImportExportScreen.tsx` | `services/bulkImportExportServices.ts` | line 7 |
| `screens/principal/ClassDetailsScreen.tsx` | `services/classServices.ts` | line 41 |
| `screens/principal/ClassDetailsScreen.tsx` | `services/sectionServices.ts` | line 45 |
| `screens/principal/ClassDetailsScreen.tsx` | `theme/index.ts` | line 51 |
| `screens/principal/ClassDetailsScreen.tsx` | `types/index.ts` | line 57 |
| `screens/principal/ClassDetailsScreen.tsx` | `store/index.ts` | line 62 |
| `screens/principal/ClassManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/principal/ClassManagementScreen.tsx` | `services/classServices.ts` | line 18 |
| `screens/principal/ClassManagementScreen.tsx` | `services/academicYearServices.ts` | line 19 |
| `screens/principal/ExamSetupScreen.tsx` | `components/ConfirmProvider.tsx` | line 8 |
| `screens/principal/ExamSetupScreen.tsx` | `services/principalExamServices.ts` | line 9 |
| `screens/principal/ExamSubjectsScreen.tsx` | `services/principalExamSubjectServices.ts` | line 4 |
| `screens/principal/ExamSubjectsScreen.tsx` | `services/principalSubjectServices.ts` | line 5 |
| `screens/principal/ExamSubjectsScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/principal/ExamTimetableScreen.tsx` | `services/principalExamTimetableServices.ts` | line 4 |
| `screens/principal/ExamTimetableScreen.tsx` | `services/principalSubjectServices.ts` | line 5 |
| `screens/principal/ExamTimetableScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `types/index.ts` | line 6 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `theme/index.ts` | line 7 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `store/index.ts` | line 8 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `components/ConfirmProvider.tsx` | line 9 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `services/academicYearServices.ts` | line 10 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `theme/index.ts` | line 32 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `services/index.ts` | line 38 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `types/index.ts` | line 42 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `services/index.ts` | line 35 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `types/index.ts` | line 45 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `store/index.ts` | line 49 |
| `screens/principal/PrincipalClassesScreen.tsx` | `types/index.ts` | line 25 |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/studentServices.ts` | line 34 |
| `screens/principal/PrincipalClassesScreen.tsx` | `theme/index.ts` | line 38 |
| `screens/principal/PrincipalClassesScreen.tsx` | `store/index.ts` | line 44 |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/academicYearServices.ts` | line 48 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/studentServices.ts` | line 26 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/sectionServices.ts` | line 27 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `types/index.ts` | line 28 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `store/index.ts` | line 29 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `theme/index.ts` | line 30 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `components/ConfirmProvider.tsx` | line 20 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `types/index.ts` | line 38 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `theme/index.ts` | line 42 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `store/index.ts` | line 48 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/academicYearServices.ts` | line 52 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/sectionServices.ts` | line 56 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `services/index.ts` | line 45 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `types/index.ts` | line 50 |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `services/index.ts` | line 32 |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `theme/index.ts` | line 36 |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `styles/principal.styles.ts` | line 39 |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `types/index.ts` | line 41 |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `types/index.ts` | line 23 |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `theme/index.ts` | line 27 |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `services/principalServices.ts` | line 31 |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `styles/principal.styles.ts` | line 34 |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `components/ConfirmProvider.tsx` | line 35 |
| `screens/principal/PrincipalDashboard.tsx` | `types/index.ts` | line 36 |
| `screens/principal/PrincipalDashboard.tsx` | `theme/index.ts` | line 41 |
| `screens/principal/PrincipalDashboard.tsx` | `store/index.ts` | line 47 |
| `screens/principal/PrincipalDashboard.tsx` | `navigation/modules.ts` | line 50 |
| `screens/principal/PrincipalDashboard.tsx` | `services/principalServices.ts` | line 52 |
| `screens/principal/PrincipalDashboard.tsx` | `services/index.ts` | line 53 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `components/index.ts` | line 35 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `services/index.ts` | line 39 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `theme/index.ts` | line 44 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `types/index.ts` | line 50 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `services/index.ts` | line 31 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `utils/index.ts` | line 35 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `types/index.ts` | line 45 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `store/index.ts` | line 50 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `types/index.ts` | line 28 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `theme/index.ts` | line 33 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `services/principalServices.ts` | line 38 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `components/ConfirmProvider.tsx` | line 45 |
| `screens/principal/PrincipalParentsScreen.tsx` | `theme/index.ts` | line 22 |
| `screens/principal/PrincipalParentsScreen.tsx` | `services/index.ts` | line 28 |
| `screens/principal/PrincipalParentsScreen.tsx` | `types/index.ts` | line 36 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `components/index.ts` | line 44 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `services/index.ts` | line 48 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `theme/index.ts` | line 55 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `types/index.ts` | line 61 |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `components/ConfirmProvider.tsx` | line 4 |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `services/principalReportCardAnalyticsServices.ts` | line 5 |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `components/ConfirmProvider.tsx` | line 6 |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `services/principalReportCardServices.ts` | line 7 |
| `screens/principal/PrincipalResultsScreen.tsx` | `components/ConfirmProvider.tsx` | line 4 |
| `screens/principal/PrincipalResultsScreen.tsx` | `services/principalResultsServices.ts` | line 5 |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | `services/principalStudentPerformanceTrendServices.ts` | line 3 |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | `services/performanceTrendExports.ts` | line 4 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `types/index.ts` | line 32 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `services/principalServices.ts` | line 47 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `theme/index.ts` | line 50 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `store/index.ts` | line 56 |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 18 |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | `services/principalSubjectServices.ts` | line 20 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `types/index.ts` | line 25 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `services/authServices.ts` | line 30 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `theme/index.ts` | line 34 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `components/ConfirmProvider.tsx` | line 38 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `types/index.ts` | line 9 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `theme/index.ts` | line 29 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `services/principalServices.ts` | line 35 |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `services/teacherSubjectMappingServices.ts` | line 14 |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 3 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `services/principalTimetableServices.ts` | line 19 |
| `screens/ProfileScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/ProfileScreen.tsx` | `services/authServices.ts` | line 28 |
| `screens/PromotionDemotion.tsx` | `components/ConfirmProvider.tsx` | line 10 |
| `screens/PromotionDemotion.tsx` | `services/academicYearServices.ts` | line 15 |
| `screens/PromotionDemotion.tsx` | `services/studentServices.ts` | line 16 |
| `screens/PromotionDemotion.tsx` | `theme/index.ts` | line 17 |
| `screens/SectionManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 28 |
| `screens/SectionManagementScreen.tsx` | `services/classServices.ts` | line 33 |
| `screens/SectionManagementScreen.tsx` | `services/academicYearServices.ts` | line 34 |
| `screens/SectionManagementScreen.tsx` | `services/sectionServices.ts` | line 35 |
| `screens/SectionManagementScreen.tsx` | `types/index.ts` | line 40 |
| `screens/SplashScreen.tsx` | `store/index.ts` | line 11 |
| `screens/SplashScreen.tsx` | `types/index.ts` | line 15 |
| `screens/SplashScreen.tsx` | `theme/index.ts` | line 20 |
| `screens/StudentDetails.tsx` | `components/index.ts` | line 45 |
| `screens/StudentDetails.tsx` | `services/index.ts` | line 49 |
| `screens/StudentDetails.tsx` | `services/studentServices.ts` | line 53 |
| `screens/StudentDetails.tsx` | `theme/index.ts` | line 57 |
| `screens/StudentDetails.tsx` | `types/index.ts` | line 63 |
| `screens/StudentDetails.tsx` | `store/index.ts` | line 71 |
| `screens/StudentFeeHistory.tsx` | `components/index.ts` | line 18 |
| `screens/StudentFeeHistory.tsx` | `services/index.ts` | line 24 |
| `screens/StudentFeeHistory.tsx` | `theme/index.ts` | line 26 |
| `screens/StudentFeeHistory.tsx` | `types/index.ts` | line 32 |
| `screens/StudentRegistration.tsx` | `components/index.ts` | line 13 |
| `screens/StudentRegistration.tsx` | `theme/index.ts` | line 17 |
| `screens/StudentRegistration.tsx` | `types/index.ts` | line 22 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/ConfirmProvider.tsx` | line 27 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/index.ts` | line 43 |
| `screens/StudentRegistrationFormScreen.tsx` | `theme/index.ts` | line 49 |
| `screens/StudentRegistrationFormScreen.tsx` | `types/index.ts` | line 54 |
| `screens/StudentRegistrationFormScreen.tsx` | `services/studentServices.ts` | line 60 |
| `screens/StudentRegistrationFormScreen.tsx` | `utils/index.ts` | line 64 |
| `screens/StudentRegistrationFormScreen.tsx` | `store/index.ts` | line 73 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `services/index.ts` | line 34 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `components/index.ts` | line 40 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `theme/index.ts` | line 44 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `types/index.ts` | line 36 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `theme/index.ts` | line 41 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `services/teacherServices.ts` | line 47 |
| `screens/teacher/TeacherDashboard.tsx` | `types/index.ts` | line 32 |
| `screens/teacher/TeacherDashboard.tsx` | `theme/index.ts` | line 37 |
| `screens/teacher/TeacherDashboard.tsx` | `store/index.ts` | line 43 |
| `screens/teacher/TeacherDashboard.tsx` | `services/teacherServices.ts` | line 46 |
| `screens/teacher/TeacherDashboard.tsx` | `services/index.ts` | line 47 |
| `screens/teacher/TeacherLeaveScreen.tsx` | `components/ConfirmProvider.tsx` | line 14 |
| `screens/teacher/TeacherLeaveScreen.tsx` | `services/teacherServices.ts` | line 33 |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `services/teacherServices.ts` | line 46 |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | `services/teacherServices.ts` | line 27 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `types/index.ts` | line 34 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `services/teacherServices.ts` | line 45 |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | `types/index.ts` | line 33 |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | `services/teacherServices.ts` | line 38 |
| `screens/teacher/TeacherProfileScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/teacher/TeacherProfileScreen.tsx` | `services/teacherServices.ts` | line 29 |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `components/ConfirmProvider.tsx` | line 6 |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `services/teacherReportCardServices.ts` | line 7 |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `components/ConfirmProvider.tsx` | line 22 |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `services/teacherServices.ts` | line 27 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `types/index.ts` | line 38 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `theme/index.ts` | line 43 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `services/teacherServices.ts` | line 49 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `types/index.ts` | line 34 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `theme/index.ts` | line 38 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `services/teacherServices.ts` | line 44 |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | `services/teacherServices.ts` | line 17 |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | `services/teacherStudentPerformanceTrendServices.ts` | line 3 |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | `services/performanceTrendExports.ts` | line 4 |
| `screens/teacher/TeacherTimetableScreen.tsx` | `services/teacherServices.ts` | line 25 |
| `services/academicYearServices.ts` | `types/index.ts` | line 1 |
| `services/academicYearServices.ts` | `services/client.ts` | line 5 |
| `services/adminAttendanceLeaveServices.ts` | `services/client.ts` | line 1 |
| `services/adminServices.ts` | `services/client.ts` | line 1 |
| `services/attendanceServices.ts` | `services/client.ts` | line 1 |
| `services/authServices.ts` | `types/index.ts` | line 1 |
| `services/authServices.ts` | `services/client.ts` | line 8 |
| `services/bulkImportExportServices.ts` | `services/client.ts` | line 1 |
| `services/bulkImportServices.ts` | `services/client.ts` | line 2 |
| `services/classServices.ts` | `types/index.ts` | line 1 |
| `services/classServices.ts` | `services/client.ts` | line 12 |
| `services/client.ts` | `services/sessionBridge.ts` | line 8 |
| `services/couponServices.ts` | `types/index.ts` | line 2 |
| `services/couponServices.ts` | `services/client.ts` | line 3 |
| `services/financeServices.ts` | `services/client.ts` | line 1 |
| `services/parentResultsServices.ts` | `services/client.ts` | line 1 |
| `services/parentServices.ts` | `services/client.ts` | line 1 |
| `services/platformAdminServices.ts` | `services/client.ts` | line 1 |
| `services/principalExamServices.ts` | `services/client.ts` | line 1 |
| `services/principalExamSubjectServices.ts` | `services/client.ts` | line 1 |
| `services/principalExamTimetableServices.ts` | `services/client.ts` | line 1 |
| `services/principalReportCardAnalyticsServices.ts` | `services/client.ts` | line 1 |
| `services/principalReportCardServices.ts` | `services/client.ts` | line 1 |
| `services/principalResultsServices.ts` | `services/client.ts` | line 1 |
| `services/principalServices.ts` | `services/client.ts` | line 1 |
| `services/principalStudentPerformanceTrendServices.ts` | `services/client.ts` | line 1 |
| `services/principalSubjectServices.ts` | `services/client.ts` | line 1 |
| `services/principalTimetableServices.ts` | `services/client.ts` | line 1 |
| `services/reportServices.ts` | `types/index.ts` | line 1 |
| `services/reportServices.ts` | `services/client.ts` | line 8 |
| `services/sectionServices.ts` | `services/client.ts` | line 1 |
| `services/studentServices.ts` | `types/index.ts` | line 1 |
| `services/studentServices.ts` | `services/client.ts` | line 15 |
| `services/teacherReportCardServices.ts` | `services/client.ts` | line 1 |
| `services/teacherReportCardServices.ts` | `services/principalReportCardServices.ts` | line 3 |
| `services/teacherServices.ts` | `services/client.ts` | line 1 |
| `services/teacherStudentPerformanceTrendServices.ts` | `services/client.ts` | line 1 |
| `services/teacherSubjectMappingServices.ts` | `services/client.ts` | line 1 |
| `services/txnServices.ts` | `services/client.ts` | line 1 |
| `services/txnServices.ts` | `types/index.ts` | line 3 |
| `store/useUserStore.ts` | `services/client.ts` | line 7 |
| `store/useUserStore.ts` | `storage.ts` | line 8 |
| `styles/createPrincipal.styles.ts` | `theme/colors.ts` | line 2 |
| `styles/createPrincipal.styles.ts` | `theme/metrics.ts` | line 3 |
| `styles/dashboard.styles.ts` | `theme/colors.ts` | line 2 |
| `styles/dashboard.styles.ts` | `theme/metrics.ts` | line 3 |
| `styles/platformSchool.styles.ts` | `theme/colors.ts` | line 2 |
| `styles/platformSchool.styles.ts` | `theme/metrics.ts` | line 3 |
| `styles/platformSchools.styles.ts` | `theme/colors.ts` | line 2 |
| `styles/platformSchools.styles.ts` | `theme/metrics.ts` | line 3 |
| `styles/principal.styles.ts` | `theme/colors.ts` | line 2 |
| `styles/principal.styles.ts` | `theme/metrics.ts` | line 3 |
| `theme/commonStyles.ts` | `theme/colors.ts` | line 4 |
| `theme/commonStyles.ts` | `theme/metrics.ts` | line 5 |
| `theme/commonStyles.ts` | `theme/typography.ts` | line 6 |
| `types/authApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/authApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/classApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/classApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/couponApiTypes.ts` | `types/entityTypes.ts` | line 1 |
| `types/entityTypes.ts` | `types/commonApiTypes.ts` | line 5 |
| `types/reportApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/reportApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/screenTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/studentApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/studentApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/txnApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/txnApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `types/userApiTypes.ts` | `types/commonApiTypes.ts` | line 1 |
| `types/userApiTypes.ts` | `types/entityTypes.ts` | line 2 |
| `utils/studentUtils.ts` | `types/index.ts` | line 1 |
| `utils/userUtils.ts` | `store/index.ts` | line 1 |
| `utils/userUtils.ts` | `types/index.ts` | line 3 |

## 15. Configuration, platforms, and assets

### Configuration and platform files

| File | Responsibility |
|---|---|
| `package.json` | Expo/React Native scripts, runtime dependencies, development dependencies, and documentation hooks |
| `package-lock.json` | npm dependency resolution lockfile |
| `tsconfig.json` | TypeScript compiler configuration |
| `babel.config.js` | Babel transform configuration used by Expo |
| `metro.config.js` | Metro bundler configuration |
| `app.json` | Expo application identity, icons, splash, platform metadata, and plugins |
| `eas.json` | EAS build and submission profiles |
| `vercel.json` | Web deployment configuration |
| `.eslintrc.json` | ESLint rules and TypeScript/React lint integration |
| `index.js` | React Native/Expo entry-point registration |
| `android/` | Android Gradle project and native application configuration |
| `ios/` | iOS CocoaPods/Xcode project configuration |

Detected configuration files: `package.json`, `tsconfig.json`, `babel.config.js`, `metro.config.js`, `app.json`, `eas.json`, `vercel.json`, `.eslintrc.json`, `index.js`, `android/build.gradle`, `android/settings.gradle`, `android/app/build.gradle`, `ios/Podfile`, `ios/Podfile.lock`.

### Assets

- `assets/adaptive-icon.png` — application icon, splash, favicon, or image asset
- `assets/adaptive-icon1.png` — application icon, splash, favicon, or image asset
- `assets/adaptive-icon2.png` — application icon, splash, favicon, or image asset
- `assets/bookLoader.json` — animation or error-state data
- `assets/error.json` — animation or error-state data
- `assets/favicon.png` — application icon, splash, favicon, or image asset
- `assets/favicon1.png` — application icon, splash, favicon, or image asset
- `assets/icon.png` — application icon, splash, favicon, or image asset
- `assets/icon1.png` — application icon, splash, favicon, or image asset
- `assets/icon2.jpg` — image asset
- `assets/icon2.png` — application icon, splash, favicon, or image asset
- `assets/index.ts` — bundled asset
- `assets/splash.png` — application icon, splash, favicon, or image asset

### Platform-specific behavior

- `screens/ThermalPrinter.native.ts` is the native thermal-printer adapter.
- `screens/ThermalPrinter.web.ts` is the web adapter selected by platform resolution.
- `screens/ThermalPrinter.tsx` provides the shared printer-facing surface.
- Expo resolves platform files by suffix, so changes to printing must be evaluated on native and web separately.
- Android and iOS folders contain generated/native build state; application behavior should normally be changed in TypeScript/Expo configuration first.

## 16. Operational notes and known structural boundaries

- The API base URL is configured in `services/client.ts`; changing environments currently requires changing the configured URL or introducing an environment configuration layer.
- Authentication persistence is keyed as `userStore` in AsyncStorage and is consumed by both Zustand hydration and the Axios interceptor.
- The access token is sent in the nonstandard `x-access-token` header; backend and client must remain aligned.
- Only responses with HTTP 401 and error code `TOKEN_EXPIRED` enter the refresh flow. Other 401/403 responses are rejected normally.
- Concurrent token refreshes share one promise, preventing a refresh storm. A failed refresh invokes the registered session-expiration handler once.
- React Query is the server-state cache; Zustand is the persisted identity/session store. They have different lifecycles and should not be substituted for one another.
- Some route names and legacy registries are broader than the currently imported live screens. Use the complete inventory and route-registration lists to distinguish declared, registered, and reachable features.
- Generated documentation describes detectable structure. Business rules, backend authorization, validation semantics, and server-side side effects must be confirmed in the corresponding service implementation and API contract.
