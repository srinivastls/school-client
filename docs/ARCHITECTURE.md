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
- ChangePassword = `ChangePassword`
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
- ParentComplaint = `ParentComplaint`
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
- PrincipalComplaints = `PrincipalComplaints`
- PrincipalAnnouncements = `PrincipalAnnouncements`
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
- IdCardGeneration = `IdCardGeneration`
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
- ChangePassword (App.tsx)
- ChangePassword (navigation/screens.ts)
- ClassManagement (App.tsx)
- CouponList (App.tsx)
- CouponList (navigation/screens.ts)
- CreateCoupon (App.tsx)
- CreateCoupon (navigation/screens.ts)
- EditStudent (App.tsx)
- Home (App.tsx)
- Home (navigation/screens.ts)
- IdCardGeneration (App.tsx)
- ImportExport (App.tsx)
- Invoice (App.tsx)
- Invoice (navigation/screens.ts)
- Login (App.tsx)
- Login (navigation/screens.ts)
- OldStudentRegistrationFormScreen (App.tsx)
- OldStudentRegistrationFormScreen (navigation/screens.ts)
- ParentChildDetails (App.tsx)
- ParentComplaint (App.tsx)
- ParentDashboard (App.tsx)
- ParentResults (App.tsx)
- PlatformAdminCreatePrincipal (App.tsx)
- PlatformAdminCreateSchool (App.tsx)
- PlatformAdminDashboard (App.tsx)
- PlatformAdminSchoolDetails (App.tsx)
- PlatformSchools (App.tsx)
- PrincipalAcademicYearManagement (App.tsx)
- PrincipalAcademics (App.tsx)
- PrincipalAcademics (navigation/screens.ts)
- PrincipalAdminDetails (App.tsx)
- PrincipalAnnouncements (App.tsx)
- PrincipalAttendanceDashboard (App.tsx)
- PrincipalClassDetails (App.tsx)
- PrincipalClassStudents (App.tsx)
- PrincipalClassStudents (navigation/screens.ts)
- PrincipalClassTeachers (App.tsx)
- PrincipalClasses (App.tsx)
- PrincipalClasses (navigation/screens.ts)
- PrincipalComplaints (App.tsx)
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
| `screens/BulkStudentIdCards.tsx` | BulkStudentIdCards.tsx | — |
| `screens/ChangePasswordScreen.tsx` | ChangePasswordScreen.tsx | ChangePasswordScreen |
| `screens/CouponListScreen.tsx` | CouponListScreen.tsx | — |
| `screens/CreateCouponScreen.tsx` | CreateCouponScreen.tsx | — |
| `screens/EditStudentScreen.tsx` | EditStudentScreen.tsx | — |
| `screens/HomeScreen.tsx` | HomeScreen.tsx | — |
| `screens/index.ts` | index.ts | — |
| `screens/Invoice.tsx` | Invoice.tsx | — |
| `screens/LoginScreen.tsx` | LoginScreen.tsx | — |
| `screens/OldStudentRegistrationFormScreen.tsx` | OldStudentRegistrationFormScreen.tsx | — |
| `screens/parent/ParentChildDetailsScreen.tsx` | parent | — |
| `screens/parent/ParentComplaintScreen.tsx` | parent | — |
| `screens/parent/parentComplaintUtils.ts` | parent | getComplaintValidationError |
| `screens/parent/ParentDashboard.tsx` | parent | — |
| `screens/parent/parentPortalUtils.ts` | parent | isValidApiDate, getDateRangeError, formatParentAmount, formatParentDate, getParentErrorMessage, getPaymentAmounts, runLatestRequest |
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
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | principal | — |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassesScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | principal | — |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | principal | — |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | principal | — |
| `screens/principal/PrincipalComplaintsScreen.tsx` | principal | — |
| `screens/principal/principalComplaintUtils.ts` | principal | TEACHER_COMPLAINT_STATUSES, getComplaintPageCount, getComplaintErrorMessage, getAssigneeId, getComplaintAssignedUserId, getComplaintUpdateValidationError, buildComplaintUpdate, formatComplaintDate, getComplaintPersonName, getAcademicGroupName |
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
| `services/parentServices.ts` | PARENT_COMPLAINT_CATEGORIES, parentServices | 4 |
| `services/performanceTrendExports.ts` | — | — |
| `services/platformAdminServices.ts` | whatsappServiceKeys, platformAdminServices | 17 |
| `services/platformWhatsAppRequestFactory.ts` | createPlatformWhatsAppServices | — |
| `services/platformWhatsAppUtils.ts` | getWhatsAppSettingsViewState, setWhatsAppServiceValue, isWhatsAppServicePending, getWhatsAppSettingsErrorMessage | — |
| `services/principalComplaintServices.ts` | COMPLAINT_STATUSES, COMPLAINT_CATEGORIES, principalComplaintServices | 4 |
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
| `services/principalWhatsAppRequestFactory.ts` | createPrincipalWhatsAppServices | — |
| `services/principalWhatsAppServices.ts` | principalWhatsAppServices | — |
| `services/principalWhatsAppUtils.ts` | formatLocalDate, isValidIsoDate, parseFeeDueReminderResult, parseAnnouncementSendResult, getWhatsAppErrorMessage, isWhatsAppAnnouncementEligible, parseWhatsAppAnnouncements | — |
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
- GET `/parent/children/${encodeURIComponent(studentId)}/attendance` — `services/parentServices.ts`
- GET `/parent/children/${encodeURIComponent(studentId)}/fees` — `services/parentServices.ts`
- POST `/parent/children/${encodeURIComponent(studentId)}/complaints` — `services/parentServices.ts`
- GET `/parent/children/${encodeURIComponent(studentId)}/complaints` — `services/parentServices.ts`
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
- DELETE `/platform/schools/${schoolId}/academic-years/${academicYearId}` — `services/platformAdminServices.ts`
- DELETE `/platform/schools/${schoolId}` — `services/platformAdminServices.ts`
- GET `/complaints` — `services/principalComplaintServices.ts`
- GET `/complaints/assignees` — `services/principalComplaintServices.ts`
- GET `/complaints/${encodeURIComponent(complaintId)}` — `services/principalComplaintServices.ts`
- PATCH `/complaints/${encodeURIComponent(complaintId)}` — `services/principalComplaintServices.ts`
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
| `screens/admin/AdminDashboard.tsx` | `services/adminServices` | `StudentRegistrationForm`, `AdminTeacherAttendance`, `AdminLeaveApprovals`, `PrincipalComplaints`, `SectionManagement`, `BulkImport`, `CouponList` | local UI/state only |
| `screens/admin/AdminFeatureCard.tsx` | — | — | local UI/state only |
| `screens/admin/AdminFeatureMenuScreen.tsx` | — | `AdminFeatureMenu` | local UI/state only |
| `screens/admin/AdminFinanceManagement.tsx` | — | — | local UI/state only |
| `screens/admin/AdminLeaveApprovals.tsx` | `services/adminAttendanceLeaveServices` | — | uses confirmation/alert bridge |
| `screens/admin/AdminModulePlaceholder.tsx` | — | — | local UI/state only |
| `screens/admin/AdminReports.tsx` | — | — | local UI/state only |
| `screens/admin/AdminSchoolSettings.tsx` | — | `CouponList` | local UI/state only |
| `screens/admin/AdminStaffManagement.tsx` | — | — | local UI/state only |
| `screens/admin/AdminStudentDetails.tsx` | `services/studentServices` | `AdminStudentDetails` | local UI/state only |
| `screens/admin/AdminStudentEdit.tsx` | `services/studentServices` | `AdminStudentEdit` | uses confirmation/alert bridge |
| `screens/admin/AdminStudentManagement.tsx` | `services/studentServices` | `AdminStudentManagement`, `AdminStudentDetails`, `AdminStudentEdit`, `AdminStudentRegistration` | uses confirmation/alert bridge |
| `screens/admin/AdminStudentRegistration.tsx` | `services/studentServices` | `AdminStudentRegistration` | uses confirmation/alert bridge |
| `screens/admin/AdminTeacherAttendance.tsx` | `../services` | — | writes server data (useMutation); uses confirmation/alert bridge |
| `screens/admin/BulkImportScreen.tsx` | `services/bulkImportServices` | — | uses confirmation/alert bridge |
| `screens/admin/DashboardModuleCard.tsx` | — | — | local UI/state only |
| `screens/BulkStudentIdCards.tsx` | `services/studentServices`, `services/principalServices`, `services/academicYearServices` | — | local UI/state only |
| `screens/ChangePasswordScreen.tsx` | `services` | `ChangePassword`, `Home` | uses authenticated user store; uses confirmation/alert bridge |
| `screens/CouponListScreen.tsx` | `services` | `StudentDetails` | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/CreateCouponScreen.tsx` | `services` | `CouponList` | uses confirmation/alert bridge |
| `screens/EditStudentScreen.tsx` | `services/studentServices` | `EditStudent`, `StudentDetails`, `Login`, `PrincipalDashboard` | reads server data (useQuery); uses authenticated user store; uses confirmation/alert bridge |
| `screens/HomeScreen.tsx` | — | `Home`, `PlatformAdminDashboard`, `PrincipalDashboard`, `AdminDashboard`, `TeacherDashboard`, `ParentDashboard` | uses authenticated user store |
| `screens/index.ts` | — | — | local UI/state only |
| `screens/Invoice.tsx` | — | `Invoice` | local UI/state only |
| `screens/LoginScreen.tsx` | `services` | `Login`, `ChangePassword`, `Home` | writes server data (useMutation); uses authenticated user store; uses confirmation/alert bridge |
| `screens/OldStudentRegistrationFormScreen.tsx` | `services/studentServices` | `EditStudent` | uses confirmation/alert bridge |
| `screens/parent/ParentChildDetailsScreen.tsx` | `services/parentServices` | `ParentChildDetails`, `Invoice`, `ParentResults`, `ParentComplaint` | local UI/state only |
| `screens/parent/ParentComplaintScreen.tsx` | `services/parentServices` | `ParentComplaint` | local UI/state only |
| `screens/parent/parentComplaintUtils.ts` | `services/parentServices` | — | local UI/state only |
| `screens/parent/ParentDashboard.tsx` | `services/parentServices` | `ParentChildDetails`, `ParentComplaint` | reads server data (useQuery) |
| `screens/parent/parentPortalUtils.ts` | `services/parentServices` | — | local UI/state only |
| `screens/parent/ParentResultsScreen.tsx` | `services/parentResultsServices` | `ParentResults` | uses confirmation/alert bridge |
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
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `services/principalWhatsAppServices`, `services/principalWhatsAppUtils` | — | uses authenticated user store; uses confirmation/alert bridge |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `../services` | — | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/studentServices`, `services/academicYearServices` | `PrincipalClassDetails`, `PrincipalDashboard` | reads server data (useQuery); uses authenticated user store |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/studentServices`, `services/sectionServices` | `StudentDetails`, `Login` | reads server data (useQuery); writes server data (useMutation); uses authenticated user store |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/academicYearServices`, `services/sectionServices` | — | uses authenticated user store; uses confirmation/alert bridge |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `../services` | `PrincipalFeeCollection`, `Invoice` | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `services/principalComplaintServices` | `PrincipalComplaints` | uses authenticated user store |
| `screens/principal/principalComplaintUtils.ts` | `services/principalComplaintServices` | — | local UI/state only |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation) |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | `services/principalServices` | — | uses confirmation/alert bridge |
| `screens/principal/PrincipalDashboard.tsx` | `services/principalServices`, `../services` | `Login`, `PrincipalStudents`, `PrincipalTeachers`, `AdminTeacherAttendance`, `AdminLeaveApprovals`, `PrincipalParents`, `ImportExport`, `IdCardGeneration`, `AdminList`, `PrincipalAcademicYearManagement`, `PrincipalClasses`, `SectionManagement`, `PrincipalClassTeachers`, `PromotionDemotion`, `PrincipalAcademics`, `PrincipalFinance`, `PrincipalFeeCollection`, `PrincipalComplaints`, `CouponList`, `PrincipalAnnouncements` | uses authenticated user store |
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
| `screens/ProfileScreen.tsx` | `services/authServices` | `ChangePassword` | uses confirmation/alert bridge |
| `screens/PromotionDemotion.tsx` | `services/academicYearServices`, `services/studentServices` | — | reads server data (useQuery); uses confirmation/alert bridge |
| `screens/SectionManagementScreen.tsx` | `services/classServices`, `services/academicYearServices`, `services/sectionServices` | `PrincipalClassStudents` | reads server data (useQuery); writes server data (useMutation); uses confirmation/alert bridge |
| `screens/SplashScreen.tsx` | — | `SplashScreen`, `ChangePassword`, `Home`, `Login` | uses authenticated user store |
| `screens/StudentDetails.tsx` | `services`, `services/studentServices` | `StudentDetails`, `EditStudent`, `Login`, `PrincipalDashboard`, `Invoice` | reads server data (useQuery); uses authenticated user store |
| `screens/StudentFeeHistory.tsx` | `services` | — | local UI/state only |
| `screens/StudentRegistration.tsx` | — | `StudentRegistrationForm`, `OldStudentRegistrationFormScreen` | local UI/state only |
| `screens/StudentRegistrationFormScreen.tsx` | `services/studentServices` | `StudentRegistrationForm`, `Login`, `StudentDetails` | reads server data (useQuery); uses authenticated user store; uses confirmation/alert bridge |
| `screens/teacher/StudentAttendanceScreen.tsx` | `../services` | — | reads server data (useQuery); writes server data (useMutation); uses confirmation/alert bridge |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `services/teacherServices` | `TeacherSectionAttendance` | local UI/state only |
| `screens/teacher/TeacherDashboard.tsx` | `services/teacherServices`, `../services` | `Login`, `TeacherMyClasses`, `TeacherMyStudents`, `TeacherAttendance`, `PrincipalComplaints`, `TeacherMarksEntry`, `TeacherReports`, `TeacherResults`, `TeacherTimetable`, `TeacherMyAttendance`, `TeacherProfile`, `TeacherLeave` | uses authenticated user store |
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
- `components/CouponForm.tsx`: CouponFormValues
- `components/DateTimePickerField.tsx`: PickerFormat, DateTimePickerField
- `components/icon/icon.tsx`: IconProps
- `components/icon/iconTypes.ts`: IconPackType, IconSize
- `components/ModuleNavigationBar.tsx`: ModuleNavigationBar
- `components/ParentAccountOutcomeDialog.tsx`: ParentAccountOutcomeDialog
- `components/SiblingsForm.tsx`: SiblingFormType
- `components/StudentList.tsx`: Student
- `components/WhatsAppFeeReminderCard.tsx`: WhatsAppFeeReminderCard
- `components/WhatsAppServicesSection.tsx`: WhatsAppServicesSection

### Hooks

- `hooks/usePasswordInput.ts`: usePasswordInput

### Stores

- `store/useUserStore.ts`: StoredUser, LoginResponse, UserStore, useUserStore

### Styles and theme

- `styles/principal.styles.ts`: principalCreateAdminStyles, principalCreateTeacherStyles, principalAdminDetailsStyles, principalParentDetailsStyles, principalTeacherDetailsStyles
- `theme/colors.ts`: Colors
- `theme/commonStyles.ts`: CommonStyles
- `theme/dropdownStyles.ts`: dropDownPickerStyles, nativePickerStyles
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
- `@expo/metro-runtime` ~58.0.17
- `@expo/vector-icons` ^15.0.2
- `@lottiefiles/dotlottie-react` ^0.13.5
- `@lottiefiles/react-lottie-player` ^3.6.0
- `@react-native-async-storage/async-storage` 2.2.0
- `@react-native-community/cli-platform-ios` ^21.0.0
- `@react-native-community/datetimepicker` 9.2.1
- `@react-native-picker/picker` 2.11.4
- `@react-navigation/drawer` ^6.4.4
- `@react-navigation/native` ^6.0.12
- `@react-navigation/native-stack` ^6.8.0
- `@tanstack/react-query` ^5.104.2
- `@types/react` ~19.3.0
- `@types/react-native-vector-icons` ^6.4.12
- `@typescript-eslint/eslint-plugin` ^5.36.2
- `apisauce` ^2.1.6
- `axios` ^0.27.2
- `babel-preset-expo` ~58.0.0
- `base64-arraybuffer` ^1.0.2
- `dayjs` ^1.11.5
- `eslint` ^8.23.0
- `eslint-config-standard-with-typescript` ^22.0.0
- `eslint-plugin-import` ^2.26.0
- `eslint-plugin-n` ^15.2.5
- `eslint-plugin-promise` ^6.0.1
- `eslint-plugin-react` ^7.31.7
- `expo` ~58.1.0
- `expo-asset` ~58.0.20
- `expo-clipboard` ~58.0.4
- `expo-constants` ~58.0.15
- `expo-document-picker` ~58.0.5
- `expo-file-system` ~58.0.13
- `expo-font` ~58.0.11
- `expo-print` ~58.0.9
- `expo-sharing` ~58.0.24
- `expo-splash-screen` ~58.0.15
- `expo-status-bar` ~58.0.5
- `expo-system-ui` ~58.0.7
- `lottie-react-native` ~7.5.0
- `patch-package` ^8.0.1
- `react` 19.3.0
- `react-dom` 19.3.0
- `react-hook-form` 7.89.0
- `react-native` 0.88.1
- `react-native-dropdown-picker` ^5.4.2
- `react-native-gesture-handler` ~3.3.0
- `react-native-paper` ^5.0.0-rc.5
- `react-native-reanimated` 4.7.1
- `react-native-safe-area-context` ~5.11.1
- `react-native-screens` ~4.30.1
- `react-native-snackbar` ^2.9.0
- `react-native-vector-icons` ^9.2.0
- `react-native-web` ^0.21.0
- `react-native-worklets` 0.13.0
- `typescript` ~6.0.3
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
| `App.tsx` | RootStack (line 321), queryClient (line 325), navigationRef (line 329), theme (line 333), ExitConfirmationHandler (line 359), subscription (line 373), App (line 461) |
| `components/AttendanceLeavePrimitives.tsx` | Field (line 4), Button (line 8), State (line 11), styles (line 16) |
| `components/ClassList.tsx` | ClassValueMode (line 10), ClassListProps (line 12), ClassList (line 37), styles (line 48), focused (line 50), classes (line 72), items (line 80), zIndexProp (line 145), useStyles (line 171) |
| `components/ConfirmProvider.tsx` | ReactNode (line 8), AlertType (line 21), AlertOptions (line 23), ConfirmOptions (line 30), DialogRequest (line 38), DialogRequestOptions (line 59), ConfirmContextValue (line 63), ConfirmContext (line 84), ConfirmProvider (line 87), theme (line 93), queue (line 97), nextId (line 99), enqueue (line 100), item (line 106), finish (line 120), completed (line 122), next (line 123), showAlertWithOptions (line 129), showAlert (line 142), confirm (line 152), showError (line 165), pending (line 186), alertColor (line 191), useConfirm (line 266), context (line 268) |
| `components/CouponForm.tsx` | CouponFormValues (line 14), CouponFormProps (line 16), FormErrors (line 26), CouponForm (line 28), availableYears (line 61), update (line 139), validate (line 147), nextErrors (line 149), code (line 150), discount (line 151), numericDiscount (line 152), submit (line 170), nextErrors (line 172), typeLabel (line 181), styles (line 336) |
| `components/DashboardNavTiles.tsx` | NavTileItem (line 38), renderNavTile (line 49), isSecondColItem (line 63), isLastItem (line 66), addMarginRight (line 69), styles (line 73), useNavStyles (line 102), DashboardNavTiles (line 144), user (line 165), role (line 170), navigation (line 179), isPrincipal (line 185), isAdmin (line 188), isTeacher (line 191), isParent (line 194), canCreateAdmin (line 205), canViewAdminList (line 208), canViewClassData (line 217), isParentDashboard (line 227), tiles (line 234) |
| `components/DashboardPaymentTracker.tsx` | getSafeAmount (line 6), amount (line 17), data (line 22), amount (line 25), numericAmount (line 35), PaymentTrackerItem (line 45), styles (line 53), amount (line 54), useTrackerItemStyles (line 67), DashboardPaymentTracker (line 90) |
| `components/DateTimePickerField.tsx` | PickerFormat (line 13), PickerMode (line 15), Props (line 16), makeLocalDate (line 29), date (line 31), parseDate (line 38), isoMatch (line 40), displayMatch (line 48), monthMatch (line 57), formatDate (line 65), year (line 67), month (line 68), day (line 69), parseTime (line 75), match (line 77), date (line 79), formatTime (line 84), DateTimePickerField (line 89), pickerFormat (line 104), parsedValue (line 105), pickerValue (line 107), handleDateChange (line 108), openPicker (line 117), inputType (line 138), inputValue (line 140), selectedValue (line 160), selectedDate (line 169), styles (line 257) |
| `components/header/HeaderLeftDefault.tsx` | HeaderLeftDefault (line 5), styles (line 7), useStyles (line 14) |
| `components/header/index.ts` | — |
| `components/icon/icon.tsx` | sizeMap (line 20), iconPacks (line 29), IconProps (line 46), Icon (line 51), IconComponent (line 54), sizeVal (line 55) |
| `components/icon/iconTypes.ts` | IconPackType (line 1), IconSize (line 16) |
| `components/icon/index.ts` | — |
| `components/index.ts` | — |
| `components/ModuleNavigationBar.tsx` | NavItem (line 15), roleItems (line 21), roleLabels (line 54), getInitials (line 62), ModuleNavigationBarProps (line 65), ModuleNavigationBar (line 70), isCompact (line 73), user (line 74), logout (line 75), role (line 78), items (line 79), visibleItems (line 80), initials (line 81), navigateTo (line 91), handleLogout (line 96), active (line 118), styles (line 224) |
| `components/MonthDropdown.tsx` | months (line 3), Props (line 18), MonthDropdown (line 25), zIndexProp (line 33) |
| `components/Page.tsx` | Loader (line 6), styles (line 8), Error (line 30), styles (line 32), Page (line 55), styles (line 69), useStyles (line 83) |
| `components/ParentAccountOutcomeDialog.tsx` | Props (line 15), ParentAccountOutcomeDialog (line 20), display (line 27), copyCredentials (line 35), Clipboard (line 42), styles (line 128) |
| `components/PaymentForm.tsx` | PaymentForm (line 7), useStyles (line 18), styles (line 37) |
| `components/SiblingsForm.tsx` | SiblingFormType (line 7), Props (line 9), SiblingsForm (line 14), addSibling (line 19), newList (line 22), deleteSibling (line 27), newList (line 30), onChange (line 35), styles (line 100) |
| `components/StudentDetailsCard.tsx` | useStyles (line 11), StudentDetailsCard (line 42), styles (line 50), navigation (line 51), totalFee (line 61), arrearsAmount (line 65), safePendingAmount (line 68), discountAmount (line 71), paidAmount (line 72) |
| `components/StudentIdCard.tsx` | MAX_PHOTO_SIZE (line 22), ACCEPTED_TYPES (line 24), ACCEPTED_EXTENSIONS (line 25), AcademicYear (line 26), Props (line 31), ErrorResponse (line 37), getErrorMessage (line 41), requestError (line 43), responseData (line 47), status (line 49), parsed (line 55), message (line 73), getAcademicYears (line 83), value (line 85), getFileExtension (line 92), lowerName (line 94), isAcceptedPhoto (line 97), StudentIdCard (line 102), previewUri (line 137), selectedPhotoLabel (line 139), choosePhoto (line 143), result (line 146), asset (line 156), browserFile (line 162), fileInfo (line 168), DOWNLOAD_FOLDER_KEY (line 178), openPdf (line 181), fileName (line 183), blob (line 187), pdfUrl (line 191), link (line 193), buffer (line 207), base64 (line 211), permission (line 221), fileUri (line 238), generate (line 262), formData (line 274), browserFile (line 284), pdf (line 306), styles (line 365) |
| `components/StudentList.tsx` | Student (line 10), StudentListProps (line 22), StudentList (line 31), selectedSet (line 39), allSelected (line 44), selectedCount (line 50), toggleStudent (line 54), selectAll (line 64), nextIds (line 67), deselectVisibleStudents (line 76), visibleIds (line 78), toggleSelectAll (line 86), checked (line 149), styles (line 255) |
| `components/StyledDropdownMenu.tsx` | MenuProps (line 5), ButtonProps (line 7), styleAnchor (line 8), hasIcon (line 13), StyledDropdownMenu (line 27), styles (line 39) |
| `components/StyledDropDownPicker.tsx` | DropDownPickerProps (line 2), ValueType (line 3), StyledDropDownPicker (line 7) |
| `components/TransactionItem.tsx` | TransactionItem (line 14), styles (line 24), useStyles (line 77) |
| `components/WhatsAppFeeReminderCard.tsx` | FeeDueReminderResult (line 13), WhatsAppFeeReminderCard (line 16), user (line 18), sendReminders (line 26), formattedDueDate (line 33), confirmed (line 44), response (line 54), status (line 59), data (line 68), styles (line 177) |
| `components/WhatsAppServicesSection.tsx` | WhatsAppEnabledServices (line 14), WhatsAppServiceKey (line 15), ServiceDefinition (line 24), parentServices (line 30), principalServices (line 60), getEnabledValues (line 78), WhatsAppServicesSection (line 93), pendingRef (line 105), viewState (line 115), updateService (line 122), previousValue (line 128), response (line 133), renderService (line 157), serviceLabels (line 243), styles (line 248) |
| `hooks/index.ts` | — |
| `hooks/usePasswordInput.ts` | usePasswordInput (line 2), onChangePassword (line 5), onIconPress (line 11), iconProps (line 24) |
| `index.js` | — |
| `navigation/index.ts` | — |
| `navigation/modules.ts` | CommonModuleKey (line 1), CommonModule (line 8), CommonScreens (line 15), COMMON_MODULES (line 34) |
| `navigation/screens.ts` | RootScreens (line 25) |
| `screens/admin/admin.styles.ts` | adminStyles (line 2) |
| `screens/admin/AdminAttendanceCalendar.tsx` | AdminAttendanceCalendar (line 3), items (line 5) |
| `screens/admin/AdminCommunication.tsx` | AdminCommunication (line 3) |
| `screens/admin/AdminDashboard.tsx` | DashboardData (line 22), formatCurrency (line 26), formatDate (line 36), getErrorMessage (line 49), errorObject (line 59), apiMessage (line 68), SummaryCardProps (line 86), SummaryCard (line 94), AttendanceRowProps (line 129), AttendanceRow (line 135), DashboardModule (line 162), DASHBOARD_MODULES (line 170), AdminDashboard (line 305), navigation (line 307), loadDashboard (line 319), response (line 330), styles (line 669) |
| `screens/admin/AdminFeatureCard.tsx` | AdminFeatureCardProps (line 4), AdminFeatureCard (line 12), styles (line 36) |
| `screens/admin/AdminFeatureMenuScreen.tsx` | Props (line 15), FeatureDefinition (line 20), FEATURES (line 28), AdminFeatureMenu (line 129), styles (line 175) |
| `screens/admin/AdminFinanceManagement.tsx` | metrics (line 5), AdminFinanceManagement (line 13) |
| `screens/admin/AdminLeaveApprovals.tsx` | AdminLeaveApprovals (line 7), load (line 12), decide (line 14), styles (line 17) |
| `screens/admin/AdminModulePlaceholder.tsx` | AdminModulePlaceholderProps (line 3), AdminModulePlaceholder (line 10) |
| `screens/admin/AdminReports.tsx` | AdminReports (line 3), items (line 5) |
| `screens/admin/AdminSchoolSettings.tsx` | AdminSchoolSettings (line 7), navigation (line 9), items (line 11) |
| `screens/admin/AdminStaffManagement.tsx` | AdminStaffManagement (line 3), items (line 5) |
| `screens/admin/AdminStudentDetails.tsx` | Props (line 15), unwrap (line 20), AdminStudentDetails (line 27), entries (line 78) |
| `screens/admin/AdminStudentEdit.tsx` | Props (line 18), FormState (line 23), emptyForm (line 44), unwrap (line 65), value (line 72), AdminStudentEdit (line 79), update (line 87), load (line 93), response (line 96), student (line 99), save (line 140), field (line 198), locked (line 199) |
| `screens/admin/AdminStudentManagement.tsx` | Props (line 17), StudentRecord (line 22), FILTERS (line 32), asArray (line 34), normalize (line 43), AdminStudentManagement (line 69), loadStudents (line 80), response (line 91), message (line 98), visibleStudents (line 108), query (line 110), matchesSearch (line 113), matchesFilter (line 117), renderStudent (line 131), styles (line 265) |
| `screens/admin/AdminStudentRegistration.tsx` | Props (line 26), Option (line 31), FormState (line 33), initialForm (line 55), getRoot (line 77), getArray (line 79), toOption (line 86), value (line 93), label (line 100), normalizeOptions (line 110), root (line 112), AdminStudentRegistration (line 126), update (line 137), loadOptions (line 143), response (line 145), options (line 146), submit (line 173), required (line 175), response (line 220), parentAccount (line 241), renderOptions (line 249), renderInput (line 277), renderDateInput (line 300) |
| `screens/admin/AdminTeacherAttendance.tsx` | TeacherAttendanceStatus (line 37), TeacherAttendance (line 43), Teacher (line 50), AttendanceState (line 61), COLORS (line 71), getErrorMessage (line 94), responseMessage (line 99), AdminTeacherAttendance (line 131), showSnackbar (line 163), loadTeachers (line 179), response (line 190), loadedTeachers (line 195), initialAttendance (line 201), existingAttendance (line 208), markAttendanceMutation (line 258), updateStatus (line 271), updateLeaveType (line 294), updateRemark (line 317), markAllPresent (line 340), updatedAttendance (line 342), summary (line 370), status (line 378), attendancePercentage (line 409), submitAttendance (line 423), teachersOnLeaveWithoutType (line 435), teacherAttendance (line 438), payload (line 455), teacherAttendance (line 460), status (line 462), alreadySubmitted (line 488), shouldOverride (line 494), selectDate (line 537), changeDate (line 544), current (line 546), renderStatus (line 562), selected (line 568), renderTeacher (line 596), teacherAttendance (line 604), status (line 605), remarkOpen (line 608), renderHeader (line 739), today (line 802), renderEmpty (line 949), renderFooter (line 978), styles (line 1047) |
| `screens/admin/BulkImportScreen.tsx` | BulkImportScreen (line 8), chooseFile (line 15), result (line 20), asset (line 35), selectedFileName (line 47), isCsv (line 49), isXlsx (line 51), isXls (line 52), formData (line 64), browserFile (line 68), previewResult (line 97), commit (line 120), previewId (line 127), message (line 163), styles (line 251) |
| `screens/admin/DashboardModuleCard.tsx` | DashboardModuleCardProps (line 8), DashboardModuleCard (line 15), styles (line 47) |
| `screens/BulkStudentIdCards.tsx` | Student (line 19), AcademicYear (line 25), getStudents (line 31), result (line 33), saveBulkPdf (line 56), blob (line 57), url (line 62), link (line 63), base64 (line 75), uri (line 81), permission (line 89), destination (line 93), BulkStudentIdCards (line 113), loadData (line 128), studentList (line 139), studentsWithIds (line 144), response (line 147), details (line 151), id (line 156), validStudents (line 184), allSelected (line 224), toggleStudent (line 230), toggleAll (line 242), generate (line 252), validIds (line 253), pdf (line 270), responseData (line 286), parsed (line 291), selected (line 379), styles (line 440) |
| `screens/ChangePasswordScreen.tsx` | Props (line 27), PasswordErrors (line 32), getApiErrorMessage (line 38), value (line 41), message (line 44), ChangePasswordScreen (line 52), mustChangePassword (line 54), setMustChangePassword (line 57), subscription (line 76), submit (line 84), nextErrors (line 86), styles (line 297) |
| `screens/CouponListScreen.tsx` | Filter (line 31), getErrorMessage (line 33), value (line 35), StatusBadge (line 40), formatDiscount (line 53), CouponListScreenContent (line 58), navigation (line 61), query (line 72), coupons (line 77), classes (line 78), filteredCoupons (line 82), term (line 84), closeForm (line 94), save (line 101), changeStatus (line 131), confirmed (line 134), remove (line 155), confirmed (line 157), value (line 171), openStudent (line 180), student (line 183), CouponListScreen (line 272), FilterPickerProps (line 276), FilterPicker (line 283), styles (line 292) |
| `screens/CreateCouponScreen.tsx` | getErrorMessage (line 14), response (line 16), CreateCouponScreenContent (line 23), navigation (line 26), submit (line 30), CreateCouponScreen (line 58) |
| `screens/EditStudentScreen.tsx` | Props (line 77), AcademicYearOption (line 88), ClassOption (line 96), SectionOption (line 103), getInitials (line 114), parts (line 121), EditStudentScreen (line 144), styles (line 149), user (line 155), logout (line 160), isMobile (line 170), isTablet (line 173), horizontalPadding (line 177), preFetchedData (line 189), queryClient (line 198), initialAcademicYearId (line 262), initialClassNumber (line 266), initialSectionName (line 277), showSnackbar (line 410), availableAcademicYears (line 432), availableClasses (line 458), result (line 502), year (line 507), classes (line 510), item (line 524), classesForSelectedYear (line 560), selectedClassDetails (line 601), availableSections (line 625), validateData (line 751), feeFields (line 902), field (line 923), onSubmit (line 952), siblings (line 970), editPayload (line 977), followUpErrors (line 1062), updatedStudent (line 1089), handleLogout (line 1125), renderError (line 1149), renderOption (line 1171), renderProfileMenu (line 1217), renderNavbar (line 1401), renderStudentSummary (line 1596), classNumber (line 1599), useStyles (line 2855) |
| `screens/HomeScreen.tsx` | HomeScreenProps (line 25), HomeScreen (line 36), user (line 40), validRoles (line 147) |
| `screens/index.ts` | — |
| `screens/Invoice.tsx` | InvoiceTransaction (line 19), InvoiceStudent (line 40), SCHOOL (line 54), money (line 64), safe (line 66), buildReceiptHtml (line 74), th (line 91), rowsHtml (line 92), pageW (line 102), pageM (line 104), bodyW (line 105), win (line 263), downloadHtmlFile (line 285), blob (line 286), url (line 287), a (line 288), InfoRow (line 300), s (line 301), FeeRow (line 313), s (line 314), rowStyles (line 322), Invoice (line 334), styles (line 337), showMsg (line 348), name (line 360), admissionNo (line 362), phoneNo (line 363), studentClass (line 364), sectionName (line 365), paidTuitionFee (line 366), paidTextBookFee (line 368), paidNoteBookFee (line 369), paidDiary (line 370), paidTie (line 371), paidBelt (line 372), paidArrears (line 373), paidOther (line 374), paidAmount (line 375), remainingAmount (line 376), paymentRows (line 377), receiptParams (line 394), handleA4 (line 407), html (line 410), handlePrint (line 426), html (line 429), handleThermal (line 436), html (line 440), useStyles (line 588) |
| `screens/LoginScreen.tsx` | LoginNavigationProp (line 49), LoginScreen (line 60), styles (line 66), setUserDetailsFromResponse (line 73), request (line 148), result (line 166), role (line 209), validRoles (line 239), mustChangePassword (line 275), status (line 316), serverMessage (line 321), onPress (line 391), isSchoolLogin (line 426), identifier (line 435), isEmail (line 487), normalizedPhone (line 490), isMobile (line 497), useStyles (line 772) |
| `screens/OldStudentRegistrationFormScreen.tsx` | OldStudentRegistrationFormScreen (line 40), styles (line 71), navigation (line 74), showError (line 87), onPress (line 105), trimmedAdmissionNo (line 107), student (line 131), useStyles (line 250) |
| `screens/parent/ParentChildDetailsScreen.tsx` | FeeBreakdown (line 19), MonetaryValue (line 20), ParentAttendanceResponse (line 21), ParentChild (line 22), ParentFeesResponse (line 23), ChildRoute (line 34), ChildNavigation (line 39), ParentChildDetailsProps (line 44), FEE_CATEGORIES (line 50), ATTENDANCE_STATUSES (line 60), formatRelationship (line 68), ParentChildDetailsScreen (line 72), route (line 78), navigation (line 79), child (line 80), childId (line 81), section (line 82), attendanceRequest (line 99), feesRequest (line 100), appliedDates (line 101), loadAttendance (line 102), requestId (line 107), loadFees (line 126), requestId (line 128), applyAttendanceFilters (line 167), from (line 169), to (line 170), error (line 171), openInvoice (line 188), categories (line 193), remainingBalance (line 194), childAttendance (line 240), childFees (line 242), ModuleCard (line 501), FeeBreakdownRows (line 523), SummaryAmount (line 540), Loading (line 547), RequestError (line 554), styles (line 561) |
| `screens/parent/ParentComplaintScreen.tsx` | ParentChild (line 17), ParentComplaintsResponse (line 18), ParentComplaint (line 19), ParentComplaintCategory (line 20), Navigation (line 25), ParentComplaintScreen (line 30), navigation (line 32), submitInProgress (line 45), complaintRequest (line 52), loadChildren (line 53), linkedChildren (line 58), loadComplaints (line 75), requestId (line 77), submitComplaint (line 117), validationError (line 120), response (line 139), startAnotherComplaint (line 156), selectedChild (line 164), formDisabled (line 166), formatCategory (line 423), formatCreatedAt (line 427), date (line 429), Detail (line 432), styles (line 439) |
| `screens/parent/parentComplaintUtils.ts` | getComplaintValidationError (line 3) |
| `screens/parent/ParentDashboard.tsx` | FeeBreakdown (line 40), ParentChild (line 41), ParentDashboardResponse (line 42), NavigationProp (line 55), ParentDashboardScreen (line 65), navigation (line 67), parent (line 219), children (line 222), firstName (line 230), renderChild (line 242), remaining (line 248), renderEmptyChildren (line 540), formatRelationship (line 887), FEE_CATEGORIES (line 909), formatAmount (line 919), amount (line 921), getStatusStyle (line 926), getStatusDotStyle (line 946), getStatusTextStyle (line 967), styles (line 993) |
| `screens/parent/parentPortalUtils.ts` | isValidApiDate (line 5), date (line 9), getDateRangeError (line 14), formatParentAmount (line 24), amount (line 26), formatParentDate (line 31), date (line 33), getParentErrorMessage (line 38), responseMessage (line 40), getPaymentAmounts (line 44), details (line 48), categories (line 49), runLatestRequest (line 60) |
| `screens/parent/ParentResultsScreen.tsx` | Child (line 10), SubjectResult (line 15), ExamResult (line 19), ParentResultsScreen (line 24), route (line 26), requestedChildId (line 27), theme (line 28), selectedChild (line 38), selectedExam (line 40), loadChildren (line 41), data (line 43), loadResults (line 51), data (line 54), nextResults (line 55), onRefresh (line 72), styles (line 122) |
| `screens/platform/AdminProfileScreen.tsx` | ProfileScreenProps (line 36), AdminProfileScreen (line 44), theme (line 48), loadProfile (line 76), response (line 81), userProfile (line 84), onRefresh (line 124), response (line 128), userProfile (line 131), startEditing (line 164), cancelEditing (line 180), saveProfile (line 196), response (line 209), updatedProfile (line 215), SectionHeader (line 622), InfoRow (line 650), getInitials (line 689), parts (line 693), formatRole (line 717), formatDateTime (line 737), date (line 741), styles (line 760) |
| `screens/platform/CreatePrincipalScreen.tsx` | ScreenRouteProp (line 55), NavigationProp (line 60), FormErrors (line 66), MAX_NAME_LENGTH (line 80), MAX_EMAIL_LENGTH (line 82), MAX_PASSWORD_LENGTH (line 84), MAX_PHONE_LENGTH (line 86), MAX_DESIGNATION_LENGTH (line 88), CreatePrincipalScreen (line 95), navigation (line 97), route (line 100), queryClient (line 109), showMessage (line 196), clearError (line 219), next (line 230), isValidEmail (line 246), isValidPhone (line 255), digits (line 264), getPasswordStrength (line 276), validateField (line 346), validate (line 500), newErrors (line 502), cleanName (line 504), cleanEmail (line 508), passwordStrength (line 637), formReady (line 651), onCreatePrincipal (line 685), response (line 711), formatted (line 1201), SectionHeader (line 1746), FieldLabel (line 1813), FieldFeedback (line 1851), ReviewRow (line 1947) |
| `screens/platform/CreateSchoolScreen.styles.ts` | styles (line 15) |
| `screens/platform/CreateSchoolScreen.tsx` | NavigationProp (line 49), FormErrors (line 54), SUBSCRIPTION_PLANS (line 78), MAX_SCHOOL_CODE_LENGTH (line 101), MAX_SCHOOL_NAME_LENGTH (line 104), MAX_ADDRESS_LENGTH (line 106), MAX_BOARD_LENGTH (line 108), MAX_PHONE_LENGTH (line 110), MAX_STUDENTS (line 112), MAX_STAFF_ACCOUNTS (line 114), CreateSchoolScreen (line 121), navigation (line 123), clearError (line 225), next (line 236), showMessage (line 251), validateEmail (line 275), validatePhone (line 288), cleaned (line 297), validateCode (line 308), validateInteger (line 318), number (line 331), validateField (line 347), validateForm (line 554), newErrors (line 556), cleanCode (line 561), cleanName (line 596), formReady (line 743), onCreateSchool (line 769), cleanCode (line 795), cleanName (line 800), response (line 804), handleNumericChange (line 905), numeric (line 923), formatted (line 1059), formatted (line 1449), selected (line 1539), FormSection (line 1987), FieldLabel (line 2077), FieldFeedback (line 2115), PlanCard (line 2211), ReviewRow (line 2279) |
| `screens/platform/PlatformAdminDashboard.tsx` | DimensionValue (line 19), PlatformStats (line 65), School (line 86), SchoolsResponse (line 137), SortOption (line 142), StatusFilter (line 149), Props (line 162), STATUS_FILTERS (line 173), SORT_OPTIONS (line 199), getStatusStyle (line 227), formatDate (line 263), parsed (line 271), getDaysUntilExpiry (line 292), expiry (line 300), today (line 311), DashboardModule (line 337), DASHBOARD_MODULES (line 344), getExpiryInfo (line 372), days (line 376), PlatformAdminDashboard (line 417), isSmallScreen (line 429), isTablet (line 432), isDesktop (line 436), horizontalPadding (line 439), logout (line 452), user (line 458), error (line 593), message (line 603), onRefresh (line 623), handleLogout (line 664), filteredSchools (line 690), schools (line 693), query (line 698), filtered (line 703), status (line 708), matchesStatus (line 712), matchesSearch (line 718), firstDate (line 775), secondDate (line 782), attentionSchools (line 819), schools (line 822), status (line 830), expiry (line 834), initialLoading (line 857), fetching (line 861), statCardWidth (line 871), renderSchool (line 881), status (line 887), statusStyle (line 891), expiryInfo (line 896), renderHeader (line 1326), expiry (line 2006), status (line 2011), active (line 2226), renderProfileDropdown (line 2366), SectionHeading (line 2659), StatCardProps (line 2699), StatCard (line 2709), SchoolStat (line 2808), LoadingState (line 2869), EmptySchools (line 2943), formatNumber (line 3052), getInitials (line 3061), parts (line 3070), getFirstName (line 3094), getGreeting (line 3110), hour (line 3113), formatStatus (line 3127) |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | RouteProps (line 64), NavigationProp (line 69), Principal (line 75), SchoolCounts (line 92), School (line 105), AcademicYear (line 136), SchoolResponse (line 145), PlatformAdminSchoolDetails (line 156), route (line 158), navigation (line 161), queryClient (line 165), isMobile (line 174), isSmallMobile (line 178), deleteConfirmationRef (line 228), pendingDeleteRef (line 231), showMessage (line 297), value (line 309), serialized (line 319), onCreatePrincipal (line 338), onChangePrincipal (line 362), onDeletePrincipal (line 385), confirmed (line 389), updateStatus (line 425), response (line 447), confirmSuspend (line 532), confirmed (line 536), confirmReactivate (line 553), confirmed (line 556), exportFullSchool (line 569), result (line 576), exportYear (line 590), result (line 595), openDeleteConfirmation (line 609), closeDeleteConfirmation (line 625), submitDeleteConfirmation (line 637), confirmation (line 643), action (line 654), confirmDeleteYear (line 677), preview (line 686), confirmed (line 700), expectedText (line 717), confirmArchive (line 766), confirmed (line 769), confirmRestore (line 806), confirmPermanentDelete (line 824), expectedText (line 839), confirmed (line 841), result (line 865), school (line 1044), principal (line 1047), counts (line 1051), academicYears (line 1055), isActive (line 1057), isSuspended (line 1062), statusLabel (line 1067), SectionCard (line 2321), InfoRow (line 2421), StatCard (line 2494), StatusBadge (line 2575), EmptyPrincipal (line 2621), getErrorMessage (line 2698), message (line 2703), value (line 2710), serialized (line 2725), getInitials (line 2740), parts (line 2749), formatStatus (line 2785), formatDate (line 2804), date (line 2813), getStatusStyle (line 2842), deleteModalStyles (line 2877) |
| `screens/platform/PlatformSchoolsScreen.tsx` | Principal (line 50), PlatformSchool (line 57), PlatformSchoolsResponse (line 74), Props (line 78), getStatusColors (line 84), PlatformSchoolsScreen (line 115), schools (line 149), filteredSchools (line 152), query (line 155), totalStudents (line 181), activeSchools (line 188), renderSchool (line 195), status (line 201), Metric (line 407), SummaryCard (line 424) |
| `screens/principal/AcademicYearManagementScreen.tsx` | AcademicYear (line 53), AcademicYearsResponse (line 63), CreateAcademicYearPayload (line 67), PopulateAcademicYearPayload (line 74), PopulateAcademicYearResponse (line 79), AcademicYearManagementScreen (line 103), styles (line 105), navigation (line 106), queryClient (line 108), showSnackbar (line 188), academicYearsQuery (line 205), academicYears (line 211), years (line 216), currentYear (line 220), currentAcademicYear (line 233), selectedAcademicYear (line 246), createMutation (line 264), setCurrentMutation (line 313), populateMutation (line 355), summary (line 390), resetCreateForm (line 421), openCreateModal (line 433), closeCreateModal (line 443), isValidDate (line 459), handleCreateYear (line 474), name (line 477), start (line 479), end (line 482), parsedStart (line 506), parsedEnd (line 513), handleSetCurrent (line 546), formatDate (line 563), parsed (line 568), openPopulateModal (line 583), target (line 602), source (line 609), closePopulateModal (line 632), sourceYears (line 657), targetYears (line 675), handlePopulate (line 693), handleManageClasses (line 738), renderCurrentYear (line 754), renderAcademicYear (line 942), selected (line 949), renderHeader (line 1127), renderEmpty (line 1342), renderYearOption (line 1397), useStyles (line 2006) |
| `screens/principal/AdminDetailsScreen.tsx` | Admin (line 50), NavigationProp (line 71), PrincipalAdminDetailsScreen (line 81), navigation (line 84), route (line 87), queryClient (line 90), adminId (line 93), showMessage (line 111), admins (line 141), admin (line 145), statusMutation (line 157), statusText (line 282), passwordStatus (line 287), formatDate (line 298), toggleStatus (line 316), DetailRow (line 777), styles (line 817) |
| `screens/principal/BulkImportExportScreen.tsx` | Props (line 9), formats (line 11), BulkImportExportScreen (line 12), openDropdown (line 16), renderDropdown (line 17), selectedOption (line 18), chooseFile (line 27), validate (line 28), commit (line 32), saveStaff (line 33), exportFile (line 34), blob (line 36), url (line 37), bytes (line 39), base64 (line 41), uri (line 42), Button (line 44), allModules (line 45), label (line 61), updateFilter (line 79) |
| `screens/principal/ClassDetailsScreen.tsx` | PrincipalClassDetailsScreenProps (line 69), ClassDetails (line 78), PrincipalClassDetailsScreen (line 97), styles (line 101), navigation (line 102), isSmallScreen (line 114), isTablet (line 117), horizontalPadding (line 121), user (line 141), logout (line 146), createSectionMutation (line 223), message (line 249), handleCreateSection (line 264), trimmedName (line 266), response (line 324), renderCreateSectionModal (line 390), sections (line 520), message (line 532), searchValue (line 550), filteredSections (line 555), totalStudents (line 580), assignedTeachers (line 590), handleLogout (line 600), goBack (line 621), handleRefresh (line 629), openSectionStudents (line 638), renderNavbar (line 653), renderProfileDropdown (line 806), renderPageHeader (line 1023), renderClassHero (line 1092), renderFees (line 1225), renderSectionHeader (line 1285), renderSearch (line 1337), renderSection (line 1419), renderEmpty (line 1594), renderFee (line 1801), displayValue (line 1806), getInitials (line 1839), parts (line 1846), formatNumber (line 1868), feeStyles (line 1887), useStyles (line 1916) |
| `screens/principal/ClassManagementScreen.tsx` | AcademicYear (line 23), ClassItem (line 31), formatDate (line 48), date (line 51), getTotalFee (line 64), ClassManagementScreen (line 77), loadAcademicYears (line 118), response (line 122), years (line 125), currentYear (line 133), loadClasses (line 158), response (line 167), normalizedClasses (line 172), selectedYear (line 222), onRefresh (line 238), openCreateModal (line 255), openEditModal (line 272), validateForm (line 301), fees (line 350), saveClass (line 379), confirmDelete (line 462), confirmed (line 465), deleteClass (line 477), renderClass (line 513), totalFee (line 519), FeeItem (line 1113), SummaryItem (line 1131), Input (line 1149), styles (line 1191) |
| `screens/principal/ExamSetupScreen.tsx` | dateOnly (line 16), date (line 19), isDate (line 23), ExamSetupScreen (line 27), route (line 30), academicYearId (line 31), load (line 50), visibleExams (line 76), matchesSearch (line 78), matchesPublished (line 80), resetForm (line 84), openCreate (line 94), openEdit (line 99), validate (line 110), save (line 121), validationError (line 123), payload (line 132), togglePublished (line 155), next (line 158), confirmed (line 159), confirmDelete (line 186), confirmed (line 188), renderExam (line 212), styles (line 362) |
| `screens/principal/ExamSubjectsScreen.tsx` | ExamSubjectsScreen (line 9), route (line 11), academicYearId (line 12), loadBase (line 36), loadRows (line 53), params (line 57), visibleRows (line 71), formSubjects (line 75), openCreate (line 76), openEdit (line 81), save (line 86), max (line 87), weight (line 88), payload (line 93), remove (line 102), confirmed (line 104), renderRow (line 132), styles (line 183) |
| `screens/principal/ExamTimetableScreen.tsx` | dateOnly (line 10), d (line 12), validDate (line 16), validTime (line 17), ExamTimetableScreen (line 18), route (line 20), academicYearId (line 21), loadBase (line 46), loadEntries (line 63), params (line 67), visibleEntries (line 81), formSubjects (line 86), openCreate (line 87), openEdit (line 92), save (line 96), payload (line 101), remove (line 114), confirmed (line 116), renderEntry (line 142), styles (line 212) |
| `screens/principal/PrincipalAcademicsScreen.tsx` | AcademicTile (line 10), PrincipalAcademicsScreen (line 15), styles (line 17), navigation (line 18), user (line 19), logout (line 20), notify (line 23), handleLogout (line 26), confirmed (line 27), tiles (line 49), openTile (line 65), currentAcademicYearId (line 75), currentAcademicYearId (line 97), currentAcademicYearId (line 119), currentAcademicYearId (line 141), currentAcademicYearId (line 163), currentAcademicYearId (line 185), currentAcademicYearId (line 207), currentAcademicYearId (line 229), currentAcademicYearId (line 251), useStyles (line 333) |
| `screens/principal/PrincipalAdminsScreen.tsx` | Admin (line 51), NavigationProp (line 84), PrincipalAdminsScreen (line 94), styles (line 96), navigation (line 98), admins (line 145), filteredAdmins (line 153), value (line 156), renderAdmin (line 277), useStyles (line 727) |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | AnnouncementSendResult (line 18), WhatsAppAnnouncement (line 19), PrincipalAnnouncementsScreen (line 23), user (line 25), canManageAnnouncements (line 27), loadAnnouncements (line 37), response (line 47), loaded (line 48), selectedAnnouncement (line 70), sendAnnouncement (line 75), confirmed (line 89), response (line 98), styles (line 278) |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | SummaryCard (line 58), PrincipalAttendanceDashboardScreen (line 70), styles (line 73), navigation (line 81), user (line 93), message (line 168), changeDate (line 193), current (line 197), next (line 203), isToday (line 222), formatPercentage (line 233), studentCards (line 249), summary (line 254), renderSummaryCard (line 336), refreshing (line 413), useStyles (line 1517) |
| `screens/principal/PrincipalClassesScreen.tsx` | ClassCount (line 54), PrincipalClassesScreen (line 64), styles (line 66), navigation (line 73), user (line 85), academicYearId (line 100), classCounts (line 134), openClass (line 142), renderClass (line 160), studentCount (line 166), useStyles (line 873) |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | Navigation (line 30), Props (line 32), Student (line 40), SectionTeacher (line 46), SectionResponse (line 56), AvailableTeacher (line 79), AvailableTeachersResponse (line 91), PrincipalClassStudentsScreen (line 95), navigation (line 97), queryClient (line 98), user (line 100), logout (line 101), isSmallScreen (line 104), showMessage (line 112), sectionQuery (line 117), classId (line 126), classSectionsQuery (line 128), teachersQuery (line 137), assignTeacherMutation (line 148), removeTeacherMutation (line 170), section (line 189), classDetails (line 191), students (line 192), classNumber (line 193), sectionName (line 194), assignedSection (line 195), sections (line 197), classTeacher (line 203), filteredStudents (line 206), value (line 208), availableTeachers (line 220), value (line 222), teachers (line 223), openTeacherModal (line 238), closeTeacherModal (line 244), submitTeacherAssignment (line 254), confirmRemoveTeacher (line 266), openStudent (line 274), fullStudent (line 277), handleLogout (line 291), renderStudent (line 299), selected (line 619), getInitials (line 706), parts (line 711), styles (line 722) |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | AcademicYear (line 66), AcademicYearResponse (line 74), AssignmentResponse (line 78), PrincipalClassTeachersScreen (line 99), styles (line 101), navigation (line 103), isSmallScreen (line 111), isDesktop (line 114), user (line 122), showMessage (line 264), loadAcademicYears (line 278), response (line 285), data (line 289), years (line 292), current (line 302), loadAssignments (line 342), service (line 369), response (line 376), loadTeachers (line 415), response (line 422), handleRefresh (line 486), totalSections (line 511), assignedSections (line 514), unassignedSections (line 522), filteredAssignments (line 531), query (line 534), isAssigned (line 542), values (line 565), filteredTeachers (line 592), query (line 595), values (line 607), openTeacherModal (line 634), closeTeacherModal (line 655), handleAssignTeacher (line 674), handleRemoveTeacher (line 744), confirmed (line 752), renderHeader (line 793), selectedYear (line 795), selected (line 960), renderSection (line 1233), teacher (line 1240), renderTeacherModal (line 1581), selected (line 1739), currentlyAssignedElsewhere (line 1743), SummaryCard (line 2134), FilterButton (line 2208), getInitials (line 2266), parts (line 2274), formatDate (line 2296), date (line 2305), useStyles (line 2329) |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | FeeKey (line 61), FeeComponent (line 70), PayingAmountMap (line 77), StudentClass (line 80), StudentSection (line 86), Student (line 92), getClassDisplayName (line 142), getSectionDisplayName (line 167), formatAmount (line 192), PrincipalCollectFeeScreen (line 209), styles (line 212), navigation (line 220), route (line 227), queryClient (line 237), totalAmount (line 335), payingAmount (line 358), amounts (line 363), searchStudentMutation (line 407), initialAdmissionNo (line 632), searchStudent (line 643), value (line 646), updateFee (line 675), numericValue (line 712), safeValue (line 734), renderPaymentMode (line 776), selected (line 782), recordPayment (line 827), tuitionFee (line 926), textBookFee (line 932), noteBookFee (line 939), diary (line 946), tie (line 953), belt (line 960), arrears (line 967), allAmounts (line 974), pendingAmount (line 1048), componentTotal (line 1123), payload (line 1160), result (line 1230), message (line 1354), useStyles (line 1911) |
| `screens/principal/PrincipalComplaintsScreen.tsx` | ComplaintAssignee (line 26), ComplaintCategory (line 27), ComplaintPagination (line 28), ComplaintStatus (line 29), ManagedComplaint (line 30), Navigation (line 45), PAGE_SIZE (line 50), PrincipalComplaintsScreen (line 52), navigation (line 54), user (line 55), canManageComplaints (line 56), isAssignedTeacher (line 57), canAccessComplaints (line 58), wideLayout (line 60), listRequest (line 92), detailRequest (line 93), saveInProgress (line 94), selectedComplaintIdRef (line 95), resetResultsForQueryChange (line 97), loadComplaints (line 109), requestId (line 111), response (line 115), result (line 123), responsePageSize (line 125), loadAssignees (line 152), response (line 157), requestId (line 203), selectComplaint (line 229), changeStatusFilter (line 245), changeCategoryFilter (line 252), applySearch (line 259), nextSearch (line 261), saveComplaint (line 270), validationError (line 273), update (line 284), response (line 303), currentPage (line 325), totalPages (line 327), total (line 328), pageSize (line 329), firstItem (line 330), lastItem (line 331), displayedComplaint (line 332), assignedPerson (line 335), currentAssigneeLabel (line 337), assignmentLabel (line 340), availableStatuses (line 348), assigneeId (line 689), formatOption (line 754), FilterOption (line 760), FilterMenu (line 765), InfoRow (line 811), styles (line 818) |
| `screens/principal/principalComplaintUtils.ts` | TEACHER_COMPLAINT_STATUSES (line 7), ComplaintDraft (line 12), getComplaintPageCount (line 18), total (line 26), pageSize (line 27), getComplaintErrorMessage (line 30), apiError (line 35), status (line 42), getAssigneeId (line 50), getComplaintAssignedUserId (line 57), getComplaintUpdateValidationError (line 66), buildComplaintUpdate (line 85), update (line 91), currentAssignedUserId (line 92), currentNotes (line 93), nextNotes (line 94), formatComplaintDate (line 109), date (line 114), getComplaintPersonName (line 117), getAcademicGroupName (line 121) |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | NavigationProp (line 48), PrincipalCreateAdminScreen (line 58), navigation (line 60), queryClient (line 63), showMessage (line 176), createAdminMutation (line 194), validate (line 257), normalizedPhone (line 318), handleCreateAdmin (line 414) |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | PrincipalCreateTeacherScreen (line 35), navigation (line 37), showMessage (line 75), validate (line 88), newErrors (line 90), onCreateTeacher (line 127), response (line 140) |
| `screens/principal/PrincipalDashboard.tsx` | PrincipalTile (line 58), PrincipalDashboard (line 84), styles (line 86), navigation (line 88), isSmallScreen (line 103), isTablet (line 106), isDesktop (line 110), horizontalPadding (line 113), user (line 126), logout (line 132), DashboardFilter (line 161), fetchPrincipalSummary (line 183), failures (line 185), getResponseData (line 186), getItems (line 198), studentsResponse (line 219), teachersResponse (line 224), parentsResponse (line 228), academicYearId (line 232), comingSoon (line 338), handleLogout (line 352), tiles (line 380), groupedTiles (line 961), sections (line 963), principalSummary (line 984), renderSummaryCard (line 1015), renderHeader (line 1054), renderSectionHeading (line 1429), renderTile (line 1474), renderSection (line 1525), renderProfileDropdown (line 1597), filterOptions (line 1849), filteredTiles (line 1859), renderTilesGrid (line 1869), renderFilterBar (line 1894), isActive (line 1909), getSectionSubtitle (line 2003), getInitials (line 2058), parts (line 2066), getFirstName (line 2099), getGreeting (line 2119), hour (line 2121), useStyles (line 2148) |
| `screens/principal/PrincipalDefaultersScreen.tsx` | PendingDuesStudent (line 59), PendingDuesSummary (line 92), PendingDuesClassSummary (line 99), PendingDuesResponse (line 105), ClassOption (line 118), ClassSummary (line 124), PrincipalDefaultersScreen (line 143), styles (line 145), navigation (line 150), percentages (line 249), showSnackbar (line 275), generateReport (line 301), data (line 311), refresh (line 366), data (line 376), openStudent (line 411), student (line 424), formatAmount (line 465), percentageLabel (line 488), item (line 491), csvCell (line 510), text (line 512), exportReportAsExcel (line 515), headers (line 523), rows (line 540), csv (line 558), blob (line 568), url (line 571), anchor (line 572), fileUri (line 582), exportReportAsPdf (line 602), rows (line 610), html (line 626), printWindow (line 668), result (line 692), renderStudent (line 718), renderClassSummary (line 1024), renderHeader (line 1051), useStyles (line 1331) |
| `screens/principal/PrincipalFinanceScreen.tsx` | CollectionCard (line 58), FinanceReport (line 66), toAmount (line 79), amount (line 83), formatAmount (line 91), PrincipalFinanceScreen (line 105), styles (line 107), navigation (line 113), user (line 125), showSnackbar (line 144), dailyTotal (line 252), weeklyTotal (line 258), monthlyTotal (line 264), monthlyWalletTotal (line 271), error (line 284), message (line 293), loading (line 311), refreshing (line 316), refresh (line 327), collectionCards (line 340), reports (line 426), openDashboard (line 503), openReport (line 516), renderCollectionCard (line 558), renderReport (line 698), renderHeader (line 793), renderFooter (line 1120), useStyles (line 1247) |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | ParentChild (line 50), Parent (line 78), RouteProps (line 106), PrincipalParentDetailsScreen (line 117), route (line 120), navigation (line 123), queryClient (line 130), showMessage (line 170), onToggleStatus (line 195), response (line 217), initial (line 279), InfoRow (line 687), formatRelationship (line 734), formatDate (line 764), date (line 772), styles (line 798) |
| `screens/principal/PrincipalParentsScreen.tsx` | ParentChild (line 45), Parent (line 75), NavigationProp (line 103), PrincipalParentsScreen (line 113), styles (line 116), navigation (line 119), parents (line 144), filteredParents (line 153), value (line 159), renderParent (line 198), children (line 204), useStyles (line 543) |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | PercentageOption (line 72), ClassOption (line 77), formatAmount (line 87), number (line 91), escapeHtml (line 105), getClassName (line 135), PrincipalPendingDuesScreen (line 156), styles (line 159), navigation (line 162), percentageOptions (line 274), updateClassOptions (line 319), values (line 323), unique (line 327), options (line 331), loadInitialReport (line 349), data (line 352), showMessage (line 386), generateReport (line 410), data (line 419), refreshReport (line 465), data (line 474), openStudent (line 496), student (line 503), students (line 528), groupedStudents (line 537), groups (line 540), key (line 550), createStudentRows (line 589), buildPdfHtml (line 688), generatedAt (line 695), rows (line 701), classRows (line 707), downloadPdf (line 1020), html (line 1044), result (line 1048), downloadExcel (line 1129), studentRows (line 1158), studentSheet (line 1227), classRows (line 1238), classSheet (line 1256), summarySheet (line 1267), workbook (line 1308), base64 (line 1337), fileUri (line 1349), printReport (line 1425), html (line 1449), renderStudent (line 1490), renderClassSection (line 1898), classPending (line 1905), renderSummary (line 1999), renderEmpty (line 2138), useStyles (line 2801) |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | PrincipalReportCardAnalyticsScreen (line 8), route (line 10), academicYearId (line 11), theme (line 12), loadOptions (line 22), data (line 25), selectedExam (line 35), availableClasses (line 37), loadAnalytics (line 39), onRefresh (line 46), metric (line 47), styles (line 89) |
| `screens/principal/PrincipalReportCardsScreen.tsx` | PrincipalReportCardsScreen (line 10), route (line 12), academicYearId (line 13), theme (line 14), loadOptions (line 17), selectedExam (line 19), availableClasses (line 20), loadPreview (line 22), onRefresh (line 24), exportPdf (line 25), completeCards (line 27), esc (line 29), logo (line 30), pages (line 31), html (line 39), printWindow (line 49), file (line 71), togglePublish (line 95), styles (line 117) |
| `screens/principal/PrincipalResultsScreen.tsx` | ResultStudent (line 8), ResultClass (line 9), PrincipalResultsScreen (line 10), route (line 12), academicYearId (line 13), theme (line 14), selectedExam (line 25), classOptions (line 27), visibleClasses (line 28), loadExams (line 29), data (line 32), loadReport (line 36), data (line 39), refresh (line 48), togglePublish (line 50), next (line 53), ok (line 54), styles (line 106) |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | AnyRecord (line 6), PrincipalStudentPerformanceTrendsScreen (line 7), route (line 10), academicYearId (line 11), loadOptions (line 19), result (line 24), loadTrends (line 29), result (line 34), chosenClass (line 43), doExport (line 45), styles (line 105) |
| `screens/principal/PrincipalStudentsScreen.tsx` | Student (line 68), ExportRow (line 101), asText (line 131), getStudentClass (line 143), rawClass (line 145), nestedValue (line 156), getExportRows (line 193), escapeHtml (line 249), buildStudentReportHtml (line 257), columns (line 262), headerHtml (line 293), bodyHtml (line 297), PrincipalStudentsScreen (line 376), styles (line 378), navigation (line 379), isSmallScreen (line 389), isTablet (line 392), horizontalPadding (line 396), user (line 407), logout (line 412), students (line 522), searchValue (line 566), availableClasses (line 571), classSet (line 573), filteredStudents (line 586), studentName (line 589), admissionNo (line 594), className (line 600), matchesSearch (line 602), matchesClass (line 607), totalStudents (line 623), handleLogout (line 631), goToDashboard (line 654), openStudentRegistration (line 665), renderProfileDropdown (line 677), renderPageHeader (line 910), renderSummary (line 977), exportRows (line 1153), exportToExcel (line 1159), worksheet (line 1162), workbook (line 1164), base64 (line 1172), fileUri (line 1177), exportToPDF (line 1211), html (line 1214), printStudents (line 1250), html (line 1253), renderSearch (line 1271), renderStudent (line 1459), studentName (line 1465), admissionNo (line 1470), className (line 1475), renderEmpty (line 1611), getInitials (line 1909), parts (line 1916), formatNumber (line 1941), useStyles (line 1954) |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | PrincipalSubjectManagementScreen (line 24), theme (line 28), route (line 29), academicYearId (line 30), notify (line 46), loadData (line 52), selectedClass (line 80), filteredSubjects (line 82), openCreate (line 91), openEdit (line 103), saveSubject (line 111), cleanName (line 113), cleanCode (line 114), duplicate (line 117), payload (line 128), deleteSubject (line 144), confirmed (line 147), active (line 215), styles (line 327) |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | RouteProps (line 42), Teacher (line 51), PrincipalTeacherDetailsScreen (line 81), route (line 86), queryClient (line 98), showMessage (line 129), onToggleStatus (line 146), response (line 155), InfoRow (line 497), formatDate (line 522), date (line 529), styles (line 554) |
| `screens/principal/PrincipalTeachersScreen.tsx` | Teacher (line 36), GetTeachersResponse (line 52), PrincipalTeachersScreen (line 56), navigation (line 58), styles (line 62), teachers (line 110), filteredTeachers (line 118), value (line 120), renderTeacher (line 148), useStyles (line 367) |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | Option (line 16), ClassOption (line 18), Mapping (line 19), PrincipalTeacherSubjectMappingScreen (line 41), theme (line 42), notify (line 62), loadBaseOptions (line 70), loadedYears (line 78), currentYear (line 80), loadYearData (line 89), loadedClasses (line 101), selectedTeacher (line 161), selectedClass (line 163), sections (line 164), selectedSection (line 165), subjects (line 166), selectedSubject (line 167), filteredMappings (line 168), query (line 170), createMapping (line 187), removeMapping (line 214), confirmed (line 215), Picker (line 246), selected (line 266), styles (line 407) |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | DAYS (line 26), PERIODS (line 36), getMessage (line 37), PrincipalTimetableManagementScreen (line 40), theme (line 42), route (line 43), academicYearId (line 44), classes (line 71), teachers (line 73), mappings (line 74), selectedClass (line 75), sections (line 76), selectedSection (line 77), subjects (line 78), eligibleTeachers (line 81), ids (line 84), loadOptions (line 91), data (line 101), nextSections (line 118), loadEntries (line 123), data (line 128), visibleEntries (line 143), query (line 145), openCreateModal (line 159), openEditModal (line 174), saveEntry (line 185), payload (line 197), deleteEntry (line 225), deleteEntryConfirmed (line 239), changeClass (line 248), nextClass (line 251), changeSubject (line 256), possible (line 259), styles (line 428) |
| `screens/ProfileScreen.tsx` | ProfileScreenProps (line 36), ProfileScreen (line 44), theme (line 48), loadProfile (line 76), response (line 81), userProfile (line 84), onRefresh (line 124), response (line 128), userProfile (line 131), startEditing (line 163), cancelEditing (line 179), saveProfile (line 195), response (line 208), updatedProfile (line 214), SectionHeader (line 717), InfoRow (line 745), getInitials (line 784), parts (line 788), formatRole (line 812), formatDateTime (line 832), date (line 836), styles (line 855) |
| `screens/PromotionDemotion.tsx` | AcademicYear (line 23), AcademicYearResponse (line 31), PromotionStatus (line 38), Section (line 44), ClassDetails (line 49), PromotionStudent (line 56), PromotionStudentsResponse (line 81), BulkPromotionItem (line 107), BulkPromotionRequest (line 115), PromotionDemotionProps (line 121), getAcademicYearFromResponse (line 130), getAcademicYearsFromResponse (line 149), PromotionDemotion (line 172), currentAcademicYear (line 251), sourceAcademicYearId (line 256), academicYears (line 282), targetAcademicYearItems (line 287), hasValidSourceAcademicYear (line 301), hasValidTargetAcademicYear (line 306), students (line 360), sourceClasses (line 362), targetClasses (line 364), sourceClassItems (line 370), selectedSourceClass (line 379), sourceSectionItems (line 385), targetClassItems (line 399), selectedTargetClass (line 408), targetSectionItems (line 414), filteredStudents (line 450), allStudentsSelected (line 465), toggleSelectAll (line 471), newIds (line 485), toggleStudent (line 492), statusItems (line 507), handleSubmit (line 533), payload (line 592), item (line 598), response (line 615), message (line 630), isSelected (line 958), admissionNumber (line 961), className (line 966), sectionName (line 971), styles (line 1081) |
| `screens/SectionManagementScreen.tsx` | AcademicYear (line 41), SchoolClass (line 49), AvailableTeacher (line 56), ManagedSection (line 63), getErrorMessage (line 72), normalizeYears (line 75), values (line 77), normalizeClasses (line 93), values (line 95), SectionManagementScreen (line 109), navigation (line 111), colorScheme (line 113), isDark (line 114), palette (line 115), yearsQuery (line 157), years (line 164), years (line 172), selectedYear (line 178), classesQuery (line 180), classes (line 188), sectionsQuery (line 193), sections (line 199), sectionIds (line 202), studentCountsQuery (line 213), entries (line 217), response (line 220), count (line 221), section (line 227), getStudentCount (line 246), filteredSections (line 250), value (line 252), classNumber (line 255), displayName (line 256), sectionNameValue (line 257), teacher (line 258), matchesSearch (line 259), isAssigned (line 266), matchesFilter (line 268), assignedCount (line 276), studentCount (line 278), teachersQuery (line 282), availableTeachers (line 288), response (line 290), values (line 291), filteredTeachers (line 311), value (line 313), openTeacherModal (line 323), closeTeacherModal (line 337), assignTeacherMutation (line 347), message (line 360), removeTeacherMutation (line 369), message (line 382), deleteSectionMutation (line 391), message (line 402), confirmDeleteSection (line 408), submitTeacherAssignment (line 413), confirmRemoveTeacher (line 427), confirmed (line 431), createMutation (line 446), copyMutation (line 464), openCreate (line 484), confirmRemoveTeacherFor (line 491), submitCreate (line 495), name (line 497), duplicate (line 513), submitCopy (line 527), confirmed (line 541), selectedClass (line 562), styles (line 1261) |
| `screens/SplashScreen.tsx` | Props (line 24), SplashScreen (line 30), user (line 35), accessToken (line 39), hasHydrated (line 43) |
| `screens/StudentDetails.tsx` | StudentDetails (line 82), styles (line 84), queryClient (line 85), route (line 86), navigation (line 94), isSmallScreen (line 108), isTablet (line 111), horizontalPadding (line 115), user (line 127), logout (line 132), showSnackbar (line 192), currentStudent (line 280), classNumber (line 293), error (line 307), onSiblingPress (line 329), sibling (line 340), onRefresh (line 370), onEditStudent (line 380), handleDeleteStudent (line 395), studentId (line 398), value (line 421), handleLogout (line 443), goToDashboard (line 466), gotoInvoice (line 472), renderTransaction (line 490), renderFeeRow (line 516), feeRows (line 549), renderProfileDropdown (line 588), renderNavbar (line 807), renderStudentHero (line 997), renderActions (line 1115), renderInformation (line 1191), renderFeeSummary (line 1261), renderCoupon (line 1391), coupon (line 1399), renderSiblings (line 1497), renderTransactions (line 1619), initialLoading (line 1745), renderInfoRow (line 2146), getInitials (line 2194), parts (line 2201), useStyles (line 2226) |
| `screens/StudentFeeHistory.tsx` | renderTransaction (line 37), StudentFeeHistory (line 47), styles (line 55), showSnackbar (line 72), onPress (line 87), transactions (line 126), renderItem (line 152), useStyles (line 235) |
| `screens/StudentRegistration.tsx` | StudentRegistration (line 30), navigation (line 32), styles (line 36), openNewStudentRegistration (line 42), openOldStudentRegistration (line 55), useStyles (line 131) |
| `screens/StudentRegistrationFormScreen.tsx` | RegistrationSection (line 88), RegistrationClass (line 93), RegistrationAcademicYear (line 106), RegistrationOptionsResponse (line 118), Props (line 129), getInitials (line 140), parts (line 147), getFirstName (line 165), getGreeting (line 178), hour (line 181), StudentRegistrationFormScreen (line 194), isSmallScreen (line 211), isTablet (line 214), horizontalPadding (line 218), logout (line 240), user (line 246), queryClient (line 257), ParentRelationship (line 275), StudentRegistrationFormFields (line 280), academicYears (line 312), initialAcademicYearId (line 322), selectedAcademicYear (line 373), availableClasses (line 385), selectedClassDetails (line 394), availableSections (line 406), currentYear (line 427), matchingYear (line 471), sectionExists (line 512), defaultValues (line 545), parentAccountOutcomeDismissed (line 692), siblingsRef (line 700), showSnackbar (line 742), handleLogout (line 796), validateData (line 819), feeFields (line 1033), field (line 1056), sibling (line 1090), onSubmit (line 1117), valid (line 1122), parentAccount (line 1171), followUpErrors (line 1185), fullStudent (line 1192), dismissParentAccountOutcome (line 1275), renderError (line 1294), selectedAcademicYearName (line 1323), selectedClassLabel (line 1327), selectedSectionLabel (line 1340), renderProfileDropdown (line 1354), renderNavbar (line 1584), renderForm (line 1806), styles (line 3128) |
| `screens/teacher/StudentAttendanceScreen.tsx` | AcademicYear (line 56), Student (line 64), AttendanceState (line 86), SectionItem (line 92), getErrorMessage (line 101), StudentAttendanceScreen (line 116), styles (line 118), showSnackbar (line 230), loadAcademicYear (line 258), response (line 265), years (line 273), currentYear (line 285), studentsQuery (line 338), response (line 360), loadedStudents (line 362), initialAttendance (line 365), loadStudents (line 402), markAttendanceMutation (line 443), updateStatus (line 460), updateRemark (line 485), markAllPresent (line 510), updated (line 513), summary (line 549), status (line 564), attendancePercentage (line 619), submitAttendance (line 639), payload (line 682), alreadySubmitted (line 716), shouldOverride (line 722), changeDate (line 766), current (line 770), renderStatus (line 809), selected (line 816), renderStudent (line 858), studentAttendance (line 867), status (line 871), remarkOpen (line 876), renderHeader (line 1050), renderFooter (line 1563), useStyles (line 1682) |
| `screens/teacher/TeacherAttendanceScreen.tsx` | ClassGroup (line 56), TeacherAttendanceScreen (line 68), styles (line 70), navigation (line 71), isDesktop (line 81), loadSections (line 131), response (line 142), classGroups (line 189), map (line 192), visibleGroups (line 253), handleRefresh (line 276), openAttendance (line 289), renderHeader (line 316), renderClass (line 597), or (line 1026), SummaryCard (line 1065), useStyles (line 1124) |
| `screens/teacher/TeacherDashboard.tsx` | TeacherTile (line 51), TeacherDashboard (line 68), styles (line 70), navigation (line 72), isSmallScreen (line 86), isTablet (line 89), isDesktop (line 93), horizontalPadding (line 96), user (line 107), logout (line 112), loadDashboard (line 155), response (line 158), comingSoon (line 214), handleLogout (line 223), tiles (line 248), filteredTiles (line 535), renderQuickAccess (line 547), categories (line 549), isActive (line 571), renderHeader (line 603), renderTile (line 963), renderProfileDropdown (line 1010), StatCard (line 1320), getInitials (line 1400), parts (line 1408), getFirstName (line 1437), getGreeting (line 1455), hour (line 1457), useStyles (line 1476) |
| `screens/teacher/TeacherLeaveScreen.tsx` | LEAVE_TYPES (line 37), Filter (line 64), TeacherLeaveScreen (line 70), theme (line 74), loadLeaves (line 113), status (line 118), response (line 123), onRefresh (line 147), submitLeave (line 156), today (line 188), cancelRequest (line 210), confirmed (line 215), date (line 465), LeaveCard (line 536), LeaveStatus (line 620), Summary (line 651), getLeaveTypeLabel (line 681), formatApiDate (line 702), formatDisplayDate (line 710), styles (line 720) |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | RootStackParamList (line 42), Props (line 50), MarksOptionsResponse (line 60), MarksEntryResponse (line 68), StudentMark (line 76), MarkValue (line 102), getStudentKey (line 114), TeacherMarksEntryScreen (line 116), theme (line 120), loadOptions (line 186), response (line 192), classes (line 255), selectedClass (line 261), sections (line 281), subjects (line 303), section (line 305), exams (line 341), selected (line 343), classSections (line 371), loadEntry (line 481), response (line 497), initialMarks (line 505), onRefresh (line 555), updateMark (line 599), cleaned (line 611), parts (line 612), toggleAbsent (line 658), current (line 662), absent (line 664), markAllAbsent (line 700), confirmed (line 704), updated (line 714), clearAllMarks (line 736), confirmed (line 740), updated (line 750), validateMarks (line 772), maxMarks (line 776), current (line 784), numeric (line 826), saveDraft (line 878), payload (line 888), current (line 892), finalizeMarks (line 980), alreadyFinalized (line 984), confirmed (line 997), payload (line 1011), current (line 1013), filteredStudents (line 1062), query (line 1066), statistics (line 1118), current (line 1150), total (line 1178), selectedSection (line 1214), selectedSubject (line 1222), selectedExam (line 1234), student (line 2076), current (line 2078), finalized (line 2090), Stat (line 2525), getInitials (line 2574), parts (line 2580), styles (line 2614) |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | RootStackParamList (line 33), Props (line 37), TeacherMyAttendanceScreen (line 42), theme (line 44), loadAttendance (line 65), onRefresh (line 98), changeMonth (line 107), date (line 111), next (line 117), monthTitle (line 125), summary (line 151), percentage (line 153), SummaryCard (line 481), StatusChip (line 516), AttendanceRow (line 563), getCurrentMonth (line 613), date (line 615), formatDisplayDate (line 621), date (line 628), getStatusIcon (line 638), styles (line 663) |
| `screens/teacher/TeacherMyClassesScreen.tsx` | TeacherSubject (line 52), TeacherSection (line 59), TeacherClass (line 77), TeacherMyClassesScreen (line 94), styles (line 96), navigation (line 98), isDesktop (line 108), loadClasses (line 166), response (line 189), sections (line 208), classMap (line 216), exists (line 282), groupedClasses (line 308), totalSections (line 359), totalStudents (line 362), totalSubjects (line 373), handleRefresh (line 437), filteredClasses (line 450), query (line 453), classText (line 467), sectionText (line 471), subjectText (line 481), openClass (line 519), section (line 527), renderHeader (line 548), renderClass (line 755), classTeacherSections (line 761), SummaryCard (line 1304), useStyles (line 1365) |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | FilterSection (line 42), TeacherMyStudentsScreen (line 52), navigation (line 56), loadStudents (line 107), response (line 121), classes (line 162), map (line 168), visibleSections (line 219), filteredStudents (line 246), query (line 253), matchesSearch (line 261), matchesClass (line 282), matchesSection (line 287), clearFilters (line 313), handleClassFilter (line 319), handleSectionFilter (line 338), openAttendanceHistory (line 356), handleRefresh (line 382), SummaryCard (line 851), styles (line 888) |
| `screens/teacher/TeacherProfileScreen.tsx` | TeacherProfileScreen (line 32), theme (line 36), loadProfile (line 57), response (line 62), onRefresh (line 94), response (line 98), startEditing (line 126), cancelEditing (line 134), saveProfile (line 142), response (line 154), InfoRow (line 583), getInitials (line 618), parts (line 620), formatDateTime (line 640), date (line 644), styles (line 657) |
| `screens/teacher/TeacherReportCardsScreen.tsx` | TeacherReportCardsScreen (line 10), route (line 11), academicYearId (line 12), theme (line 13), loadOptions (line 16), selectedExam (line 18), availableSections (line 19), loadPreview (line 21), onRefresh (line 23), exportPdf (line 24), completeCards (line 26), esc (line 28), logo (line 29), pages (line 30), html (line 38), printWindow (line 47), file (line 69), styles (line 113) |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | RouteParams (line 38), pad (line 50), formatDateForApi (line 53), getStatusLabel (line 64), getNextStatus (line 89), TeacherSectionAttendanceScreen (line 120), navigation (line 123), route (line 126), dateString (line 211), loadAttendance (line 224), response (line 238), map (line 253), student (line 263), message (line 292), selectDate (line 327), confirmed (line 331), changeDate (line 345), next (line 347), updateStatus (line 358), current (line 365), markAllPresent (line 396), updated (line 408), student (line 414), markAllHoliday (line 441), confirmed (line 447), updated (line 459), localSummary (line 479), students (line 482), student (line 494), status (line 497), saveAttendance (line 545), unmarked (line 553), confirmed (line 558), updated (line 569), alreadySubmitted (line 584), shouldOverride (line 590), payload (line 604), value (line 606), message (line 632), handleBack (line 649), confirmed (line 653), openStudentHistory (line 673), openRemarkEditor (line 702), renderStudent (line 714), status (line 722), styles (line 1537) |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | TeacherSubject (line 56), TeacherSection (line 63), TeacherMyClassesResponse (line 81), SectionDetailsRouteProp (line 103), TeacherSectionDetailsScreen (line 112), styles (line 114), navigation (line 115), route (line 122), isDesktop (line 133), validParams (line 174), loadSection (line 184), response (line 206), sections (line 209), foundSection (line 212), handleRefresh (line 277), subjects (line 288), openStudents (line 309), openAttendance (line 337), openSubjects (line 365), openTimetable (line 384), StatCard (line 1056), ActionCard (line 1112), InfoRow (line 1197), useStyles (line 1260) |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | RouteParams (line 49), TeacherSectionStudentsScreen (line 57), styles (line 61), navigation (line 63), route (line 70), isDesktop (line 83), loadStudents (line 146), response (line 160), handleRefresh (line 216), filteredStudents (line 230), query (line 233), renderStudent (line 276), initials (line 285), ListHeader (line 449), useStyles (line 868) |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | RouteParams (line 21), statusLabel (line 30), statusIcon (line 51), formatDate (line 70), date (line 72), TeacherStudentAttendanceHistoryScreen (line 85), navigation (line 87), route (line 88), loadHistory (line 101), response (line 105), onRefresh (line 129), student (line 162), summary (line 164), SummaryItem (line 339), styles (line 354) |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | AnyRecord (line 6), TeacherStudentPerformanceTrendsScreen (line 7), route (line 10), academicYearId (line 11), loadOptions (line 19), result (line 24), loadTrends (line 29), result (line 34), chosenClass (line 43), doExport (line 45), styles (line 105) |
| `screens/teacher/TeacherTimetableScreen.tsx` | DAYS (line 31), TeacherTimetableScreen (line 41), theme (line 45), loadTimetable (line 64), response (line 70), onRefresh (line 101), selectedDayData (line 110), entries (line 125), dayData (line 219), isSelected (line 224), isToday (line 227), TimetableCard (line 415), SummaryItem (line 513), getTodayDay (line 550), day (line 553), getShortDay (line 559), getFullDay (line 586), styles (line 599) |
| `screens/ThermalPrinter.native.ts` | DiscoveredPrinter (line 5) |
| `screens/ThermalPrinter.tsx` | DiscoveredPrinter (line 1) |
| `screens/ThermalPrinter.web.ts` | DiscoveredPrinter (line 1), Printer (line 4), usePrintersDiscovery (line 6) |
| `services/academicYearServices.ts` | CreateAcademicYearRequest (line 10), CreateAcademicYearResponse (line 17), SetCurrentAcademicYearResponse (line 32), PopulateAcademicYearRequest (line 47), PopulateAcademicYearResponse (line 53), endpoints (line 79), getAcademicYears (line 106), getCurrentAcademicYear (line 123), getAcademicYearById (line 140), createAcademicYear (line 162), setCurrentAcademicYear (line 182), populateAcademicYear (line 206), academicYearServices (line 226) |
| `services/adminAttendanceLeaveServices.ts` | AttendanceStatus (line 2), unwrap (line 8), adminAttendanceLeaveServices (line 13), formattedParams (line 21), response (line 27), formattedParams (line 36), response (line 42), response (line 48), response (line 65), response (line 76), response (line 89) |
| `services/adminServices.ts` | AdminDashboardData (line 1), AdminDashboardResponse (line 36), adminServices (line 41), response (line 44) |
| `services/attendanceServices.ts` | StudentAttendanceStatus (line 5), AttendanceStudent (line 16), StudentAttendanceSummary (line 36), TeacherAttendanceSummary (line 47), ClassAttendanceSummary (line 57), SectionAttendanceSummary (line 72), AttendanceDashboardResponse (line 89), getAttendanceDashboard (line 111), GetStudentsForAttendanceRequest (line 131), GetStudentsForAttendanceResponse (line 138), getStudentsForAttendance (line 146), StudentAttendanceItem (line 172), MarkStudentAttendanceRequest (line 178), MarkStudentAttendanceResponse (line 186), markStudentAttendance (line 193), attendanceServices (line 209) |
| `services/authServices.ts` | endpoints (line 15), signin (line 33), schoolCode (line 49), endpoint (line 52), requestPayload (line 79), response (line 106), result (line 112), changePassword (line 122), response (line 126), updateTeacherStatus (line 143), response (line 148), Profile (line 159), AdminProfile (line 182), ProfileResponse (line 197), AdminProfileResponse (line 201), UpdateProfilePayload (line 205), getProfile (line 215), response (line 217), getPlatformAdminProfile (line 221), response (line 225), updateProfile (line 233), response (line 237), deleteUser (line 253), userServices (line 268) |
| `services/bulkImportExportServices.ts` | ImportModule (line 2), ExportModule (line 3), getBulkMetadata (line 4), validateBulkImport (line 5), form (line 6), commitBulkImport (line 11), downloadBulkExport (line 12), createIndividualStaff (line 14), getExportFilterOptions (line 16) |
| `services/bulkImportServices.ts` | BulkModule (line 2), ImportPreviewResponse (line 8), PreviewApiResponse (line 23), bulkImportServices (line 28), baseURL (line 40), persistedUserDetails (line 43), parsed (line 49), uploadURL (line 52), response (line 55), responseText (line 74), response (line 116) |
| `services/classServices.ts` | CopyClassesRequest (line 17), CopyClassesResponse (line 22), endpoints (line 58), getAllClasses (line 82), getClassesByAcademicYear (line 101), createClass (line 123), getClassDetails (line 141), editClassDetails (line 170), deleteClass (line 188), copyClassesToAcademicYear (line 206), classServices (line 224) |
| `services/client.ts` | AxiosRequestConfig (line 5), api (line 9), USER_STORE_KEY (line 22), StoredAuthState (line 24), RefreshResponse (line 29), ApiErrorResponse (line 33), RetryableRequestConfig (line 38), getAuthState (line 42), raw (line 44), parsed (line 49), saveAccessToken (line 55), raw (line 57), parsed (line 62), state (line 77), refreshAccessToken (line 98), state (line 106), refreshToken (line 107), response (line 117), newAccessToken (line 127), refreshError (line 142), status (line 143), originalRequest (line 179), status (line 182), data (line 184), tokenExpired (line 189), newAccessToken (line 205) |
| `services/confirmBridge.ts` | AlertType (line 1), AlertHandler (line 2), registerConfirmAlert (line 10), showGlobalAlert (line 22) |
| `services/couponServices.ts` | endpoints (line 9), getAllCoupons (line 17), createCoupon (line 22), updateCoupon (line 26), editCouponStatus (line 29), deleteCoupon (line 32), couponServices (line 35) |
| `services/financeServices.ts` | FinanceStudent (line 1), getStudentForFeeCollection (line 34), response (line 38), financeServices (line 47) |
| `services/index.ts` | — |
| `services/parentResultsServices.ts` | getChildren (line 2), response (line 4), getStudentResults (line 7), response (line 9), parentResultsServices (line 12) |
| `services/parentServices.ts` | ParentChild (line 5), MonetaryValue (line 39), FeeBreakdown (line 41), ParentProfile (line 52), ParentDashboardResponse (line 59), ParentAttendanceRecord (line 66), ParentAttendanceResponse (line 73), ParentFeePayment (line 86), ParentStudent (line 99), ParentFeesResponse (line 104), PARENT_COMPLAINT_CATEGORIES (line 114), ParentComplaintCategory (line 122), ParentComplaintRequest (line 125), ParentComplaintRecord (line 131), ParentComplaint (line 140), ParentComplaintHistoryRecord (line 144), ParentComplaintResponse (line 149), ParentComplaintsResponse (line 153), endpoints (line 163), getDashboard (line 184), response (line 187), getChildren (line 200), response (line 203), getChildAttendance (line 214), response (line 219), getChildFees (line 226), response (line 230), submitComplaint (line 236), response (line 241), getChildComplaints (line 248), response (line 252), parentServices (line 262) |
| `services/performanceTrendExports.ts` | AnyRecord (line 5), ExportFormat (line 7), safe (line 8), csvCell (line 10), buildRows (line 11), summary (line 13), subjects (line 15), students (line 17), studentResults (line 19), sheets (line 26), fileBase (line 27), table (line 29), html (line 30), result (line 31), sections (line 36), uri (line 37), workbook (line 42), base64 (line 47), uri (line 48) |
| `services/platformAdminServices.ts` | whatsappServiceKeys (line 3), WhatsAppServiceKey (line 14), WhatsAppEnabledServices (line 16), WhatsAppSettingsResponse (line 20), UpdateWhatsAppSettingsRequest (line 27), whatsappSettingsServices (line 31), platformAdminServices (line 40) |
| `services/platformWhatsAppRequestFactory.ts` | ApiClient (line 1), createPlatformWhatsAppServices (line 4) |
| `services/platformWhatsAppUtils.ts` | WhatsAppSettingsViewState (line 3), getWhatsAppSettingsViewState (line 5), setWhatsAppServiceValue (line 11), isWhatsAppServicePending (line 17), getWhatsAppSettingsErrorMessage (line 22), value (line 25), apiMessage (line 32) |
| `services/principalComplaintServices.ts` | COMPLAINT_STATUSES (line 1), COMPLAINT_CATEGORIES (line 9), ComplaintStatus (line 17), ComplaintCategory (line 19), ComplaintPerson (line 20), ComplaintAcademicGroup (line 28), ManagedComplaint (line 35), ComplaintAssignee (line 61), ComplaintPagination (line 70), ComplaintListResponse (line 78), ComplaintDetailResponse (line 83), ComplaintAssigneesResponse (line 87), ComplaintUpdate (line 91), getComplaints (line 97), response (line 106), data (line 107), getAssignees (line 113), response (line 115), data (line 116), getComplaint (line 122), response (line 126), data (line 129), updateComplaint (line 135), response (line 140), data (line 144), principalComplaintServices (line 150) |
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
| `services/principalWhatsAppRequestFactory.ts` | ApiClient (line 1), createPrincipalWhatsAppServices (line 6), announcements (line 9), response (line 20), nextTotalPages (line 25) |
| `services/principalWhatsAppServices.ts` | principalWhatsAppServices (line 2) |
| `services/principalWhatsAppUtils.ts` | formatLocalDate (line 1), year (line 1), month (line 2), day (line 3), isValidIsoDate (line 6), date (line 10), FeeDueReminderResponse (line 17), FeeDueReminderResult (line 25), isRecord (line 29), isNonNegativeInteger (line 32), parseFeeDueReminderResult (line 35), AnnouncementSendResult (line 93), parseAnnouncementSendResult (line 99), getWhatsAppErrorMessage (line 123), response (line 129), data (line 130), responseMessage (line 131), isWhatsAppAnnouncementEligible (line 163), WhatsAppAnnouncement (line 172), parseWhatsAppAnnouncements (line 182), publishedTime (line 196), published (line 198), expiryTime (line 200), expired (line 202) |
| `services/reportServices.ts` | PendingDuesStudent (line 13), PendingDuesClassSummary (line 54), PendingDuesResponse (line 63), endpoints (line 91), getPercUnpaidStudents (line 111), getPendingDues (line 137), params (line 146), getMonthOrDateReport (line 178), getStudentMonthOrDateReport (line 196), reportServices (line 214) |
| `services/sectionServices.ts` | SectionTeacher (line 5), Section (line 15), ClassWithSections (line 25), GetSectionsByClassResponse (line 32), CopySectionsRequest (line 41), CopiedSection (line 46), SkippedSection (line 52), CopySectionsResponse (line 57), AssignClassTeacherRequest (line 77), AssignedSection (line 82), AssignClassTeacherResponse (line 90), RemoveClassTeacherRequest (line 99), RemoveClassTeacherResponse (line 103), ClassTeacherAssignmentSection (line 108), GetClassTeacherAssignmentsResponse (line 113), CreateSectionRequest (line 120), CreateSectionResponse (line 126), AvailableClassTeacher (line 151), GetAvailableClassTeachersResponse (line 170), endpoints (line 178), getSectionsByClass (line 211), getClassTeacherAssignments (line 228), copySectionsToAcademicYear (line 250), assignClassTeacher (line 267), createSection (line 280), deleteSection (line 294), removeClassTeacher (line 315), getAvailableClassTeachers (line 333), GetStudentsBySectionResponse (line 344), getStudentsBySection (line 367), sectionServices (line 390) |
| `services/sessionBridge.ts` | SessionExpiredHandler (line 1), registerSessionExpiredHandler (line 5), handleSessionExpired (line 17) |
| `services/studentServices.ts` | endpoints (line 20), getStudentById (line 69), getRegistrationOptions (line 88), createStudent (line 105), siblings (line 113), reqPayload (line 117), response (line 218), parentAccount (line 222), getStudentByCoupon (line 235), editStudent (line 253), reqPayload (line 257), deleteStudent (line 356), getClassStudentCounts (line 375), PromotionStatus (line 393), PromotionSection (line 400), PromotionTargetClass (line 405), PromotionStudentResponse (line 412), PromotionStudentsResponse (line 451), BulkPromotionItem (line 486), BulkPromotionRequest (line 496), BulkPromotionResponse (line 502), GetPromotionStudentsParams (line 511), getPromotionStudents (line 517), processBulkStudentPromotion (line 536), promoteDemoteBulk (line 548), promoteDemote (line 563), getStudentsByClass (line 581), generateIdCard (line 608), generateBulkIdCards (line 631), studentServices (line 660) |
| `services/teacherReportCardServices.ts` | TeacherReportCardOptions (line 2), TeacherReportCardPreview (line 3), getOptions (line 4), getPreview (line 5), teacherReportCardServices (line 6) |
| `services/teacherServices.ts` | TeacherSubject (line 5), TeacherSection (line 12), TeacherAcademicYear (line 30), GetTeacherAssignedSectionsResponse (line 37), TeacherAttendanceStatus (line 59), TeacherSectionAttendanceStudent (line 67), TeacherSectionAttendanceResponse (line 94), getSectionAttendance (line 129), response (line 136), saveSectionAttendance (line 148), response (line 158), endpoints (line 174), TeacherSectionStudent (line 179), TeacherStudentAttendanceHistoryItem (line 206), TeacherStudentAttendanceHistoryResponse (line 215), TeacherSectionStudentsResponse (line 256), getMyClasses (line 284), getSectionStudents (line 304), response (line 307), getStudentAttendanceHistory (line 318), response (line 323), TeacherMyStudent (line 335), TeacherMyStudentsSection (line 368), TeacherMyStudentsResponse (line 379), getMyStudents (line 398), response (line 400), TeacherMarksSubject (line 406), TeacherMarksSection (line 414), TeacherMarksClass (line 420), TeacherMarksExam (line 427), TeacherMarksOptionsResponse (line 455), TeacherMarksEntryStudent (line 467), TeacherMarksEntryResponse (line 483), getTeacherMarksOptions (line 537), response (line 541), getTeacherMarksEntry (line 548), response (line 555), saveTeacherMarks (line 569), response (line 589), TeacherMyAttendanceStatus (line 597), TeacherMyAttendanceRecord (line 604), TeacherMyAttendanceResponse (line 613), TeacherMyAttendanceTodayResponse (line 637), getMyAttendance (line 643), response (line 649), getMyAttendanceToday (line 658), response (line 661), TeacherLeaveType (line 667), TeacherLeaveStatus (line 674), TeacherLeaveRequest (line 679), TeacherLeaveResponse (line 695), getMyLeaves (line 706), response (line 711), applyLeave (line 720), response (line 727), cancelLeave (line 734), response (line 736), TeacherProfile (line 742), TeacherProfileResponse (line 767), getMyProfile (line 771), response (line 773), updateMyProfile (line 779), response (line 785), TeacherTimetableDay (line 792), TeacherTimetableEntry (line 801), TeacherTimetableDayData (line 829), TeacherTimetableResponse (line 834), getMyTimetable (line 849), response (line 853), TeacherAssignedSection (line 859), TeacherAssignedSectionsResponse (line 881), getAssignedSections (line 894), response (line 896), teacherServices (line 902) |
| `services/teacherStudentPerformanceTrendServices.ts` | teacherStudentPerformanceTrendServices (line 2), response (line 5), response (line 9) |
| `services/teacherSubjectMappingServices.ts` | MappingTeacher (line 17), MappingSubject (line 26), MappingSection (line 33), MappingClass (line 38), MappingOptionsResponse (line 46), TeacherSubjectMapping (line 51), AcademicYearOption (line 81), AssignTeacherSubjectPayload (line 89), getTeachersForMapping (line 96), response (line 98), getAcademicYears (line 101), response (line 103), getSubjectsForMapping (line 106), response (line 110), getMappings (line 115), response (line 119), assignTeacherSubject (line 124), response (line 128), deleteMapping (line 131), response (line 133), teacherSubjectMappingServices (line 136) |
| `services/txnServices.ts` | endpoints (line 15), recordTxn (line 25), response (line 29), getStudentTxns (line 41), response (line 45), getTotalTxnAmount (line 57), response (line 61), txnServices (line 73) |
| `services/userServices.ts` | — |
| `storage.ts` | zustandStorage (line 3), value (line 10) |
| `store/index.ts` | — |
| `store/useUserStore.ts` | StoredUser (line 9), LoginResponse (line 29), UserStore (line 54), useUserStore (line 83), user (line 103), accessTokenFetchedAt (line 125) |
| `styles/createPrincipal.styles.ts` | createPrincipalStyles (line 3) |
| `styles/dashboard.styles.ts` | dashboardStyles (line 3) |
| `styles/index.ts` | — |
| `styles/platformSchool.styles.ts` | platformSchoolStyles (line 3) |
| `styles/platformSchools.styles.ts` | platformSchoolsStyles (line 3) |
| `styles/principal.styles.ts` | principalCreateAdminStyles (line 3), principalCreateTeacherStyles (line 68), principalAdminDetailsStyles (line 112), principalParentDetailsStyles (line 143), principalTeacherDetailsStyles (line 179) |
| `theme/colors.ts` | Colors (line 1) |
| `theme/commonStyles.ts` | CommonStyles (line 6) |
| `theme/dropdownStyles.ts` | dropDownPickerStyles (line 3), nativePickerStyles (line 38) |
| `theme/index.ts` | — |
| `theme/makeStyles.ts` | makeStyles (line 2), styles (line 11) |
| `theme/metrics.ts` | BASE_METRIC (line 1), Metrics (line 2) |
| `theme/typography.ts` | APP_FONT_FAMILY (line 10), base (line 11), Typography (line 15) |
| `types/authApiTypes.ts` | SignupRequest (line 3), SignupResponse (line 12), SigninRequest (line 13), DeleteUserRequest (line 15), DeleteUserResponse (line 18) |
| `types/classApiTypes.ts` | GetAllClassesResponse (line 3), CreateClassRequest (line 7), CreateClassResponse (line 9), GetClassResponse (line 10), EditClassRequest (line 12), EditClassResponse (line 14), DeleteClassRequest (line 15), DeleteClassResponse (line 17) |
| `types/commonApiTypes.ts` | CommonResponse (line 1) |
| `types/couponApiTypes.ts` | GetAllCouponsResponse (line 6), CreateCouponRequest (line 8), UpdateCouponRequest (line 16), EditCouponStatusRequest (line 25), DeleteCouponRequest (line 30) |
| `types/entityTypes.ts` | SchoolUserRole (line 6), PlatformAdminRole (line 13), AcademicYear (line 17), GetAcademicYearsResponse (line 25), SchoolUser (line 29), SigninRequest (line 45), SigninResponse (line 52), ChangePasswordRequest (line 60), ChangePasswordResponse (line 65), PlatformAdminSigninRequest (line 71), PlatformAdminSigninResponse (line 76), Class (line 86), CouponStatus (line 95), CouponDiscountType (line 100), Coupon (line 105), Sibling (line 116), Student (line 121), PaymentMode (line 146), AmountDetails (line 151), Transaction (line 160), CreateSchoolRequest (line 171), CreatePrincipalRequest (line 190), DeleteUserRequest (line 202), DeleteUserResponse (line 205) |
| `types/index.ts` | ArrayElement (line 9) |
| `types/reportApiTypes.ts` | GetPercUnpaidStudentRequest (line 3), GetPercUnpaidStudentResponse (line 5), GetMonthOrDateReportRequest (line 10), GetMonthOrDateReportResponse (line 17), GetStudentMonthOrDateReportRequest (line 18), GetStudentMonthOrDateReportResponse (line 25), PendingDueStudent (line 27), PendingDuesStudent (line 78), PendingDuesClassSummary (line 118), GetPendingDuesResponse (line 126), PendingDuesResponse (line 140) |
| `types/screenTypes.ts` | InvoiceStudentParams (line 3), InvoiceTransactionParams (line 14), RootStackScreenNames (line 36), ParentChild (line 166), RootStackParamList (line 185), Screen (line 443) |
| `types/studentApiTypes.ts` | GetStudentRequest (line 3), GetStudentResponse (line 5), CreateStudentRequest (line 6), WhatsAppDeliveryStatus (line 28), ParentAccountSetup (line 33), CreateStudentResponse (line 42), CreateStudentFormFields (line 46), StudentRegistrationRequest (line 56), GetStudentByCouponRequest (line 61), EditStudentRequest (line 63), EditStudentResponse (line 74), DeleteStudentRequest (line 75), DeleteStudentResponse (line 79), ClassStudentCountsResponse (line 80), PromoteDemoteRequest (line 84), PromoteDemoteResponse (line 86), StudentRegistrationSection (line 87), StudentRegistrationClass (line 92), StudentRegistrationAcademicYear (line 105), StudentRegistrationOptionsResponse (line 115), PromotionStatus (line 122), BulkPromotionItem (line 129), BulkPromotionRequest (line 137), BulkPromotionResponse (line 143) |
| `types/txnApiTypes.ts` | StudentTxnsRequest (line 3), StudentTxnsResponse (line 5), GetTotalTxnAmountRequest (line 6), GetTotalTxnAmountResponse (line 8), RecordTxnResponse (line 9), RecordTxnRequest (line 44) |
| `types/userApiTypes.ts` | GetAllUsersResponse (line 3), DeleteUserRequest (line 5), DeleteUserResponse (line 7) |
| `utils/accountSetupUtils.ts` | ParentAccountDisplay (line 4), whatsAppMessages (line 14), isRecord (line 21), validWhatsAppStatuses (line 26), getWhatsAppMessage (line 33), message (line 38), normalizeParentAccountSetup (line 48), credentials (line 53), status (line 63), getParentAccountDisplay (line 99), credentials (line 103), getParentAccountFromError (line 153), responseData (line 158), nestedData (line 163), formatParentCredentials (line 171), getAuthenticatedLandingRoute (line 180), isValidIndianMobileNumber (line 188) |
| `utils/apiUtils.ts` | throwApiError (line 1) |
| `utils/dateUtils.ts` | getDateRange (line 2), currDate (line 7), range (line 9), getDateRangeFromStartOf (line 16), currDate (line 18), firstDayOfMonth (line 19), diff (line 20) |
| `utils/errorUtils.ts` | readMessage (line 1), messages (line 11), record (line 18), getUserFacingErrorMessage (line 29), value (line 35), responseData (line 38), responseMessage (line 39) |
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
| `App.tsx` | `screens/ChangePasswordScreen.tsx` | line 94 |
| `App.tsx` | `screens/HomeScreen.tsx` | line 96 |
| `App.tsx` | `screens/index.ts` | line 97 |
| `App.tsx` | `screens/SplashScreen.tsx` | line 99 |
| `App.tsx` | `screens/principal/PrincipalSubjectManagementScreen.tsx` | line 101 |
| `App.tsx` | `screens/admin/AdminFeatureMenuScreen.tsx` | line 103 |
| `App.tsx` | `screens/admin/AdminStudentManagement.tsx` | line 105 |
| `App.tsx` | `screens/admin/AdminStudentRegistration.tsx` | line 107 |
| `App.tsx` | `screens/admin/AdminStudentEdit.tsx` | line 109 |
| `App.tsx` | `screens/admin/AdminStudentDetails.tsx` | line 111 |
| `App.tsx` | `screens/admin/BulkImportScreen.tsx` | line 115 |
| `App.tsx` | `screens/admin/AdminFinanceManagement.tsx` | line 119 |
| `App.tsx` | `screens/admin/AdminStaffManagement.tsx` | line 121 |
| `App.tsx` | `screens/admin/AdminAttendanceCalendar.tsx` | line 123 |
| `App.tsx` | `screens/admin/AdminCommunication.tsx` | line 125 |
| `App.tsx` | `screens/admin/AdminSchoolSettings.tsx` | line 127 |
| `App.tsx` | `screens/admin/AdminReports.tsx` | line 129 |
| `App.tsx` | `screens/platform/AdminProfileScreen.tsx` | line 133 |
| `App.tsx` | `screens/StudentDetails.tsx` | line 137 |
| `App.tsx` | `screens/admin/AdminDashboard.tsx` | line 140 |
| `App.tsx` | `screens/teacher/TeacherDashboard.tsx` | line 142 |
| `App.tsx` | `screens/parent/ParentDashboard.tsx` | line 144 |
| `App.tsx` | `screens/platform/PlatformSchoolsScreen.tsx` | line 146 |
| `App.tsx` | `screens/platform/PlatformAdminDashboard.tsx` | line 148 |
| `App.tsx` | `screens/platform/CreateSchoolScreen.tsx` | line 150 |
| `App.tsx` | `screens/platform/CreatePrincipalScreen.tsx` | line 152 |
| `App.tsx` | `screens/principal/PrincipalStudentsScreen.tsx` | line 153 |
| `App.tsx` | `screens/platform/PlatformAdminSchoolDetails.tsx` | line 161 |
| `App.tsx` | `screens/principal/PrincipalTeachersScreen.tsx` | line 167 |
| `App.tsx` | `screens/principal/PrincipalParentsScreen.tsx` | line 175 |
| `App.tsx` | `screens/principal/PrincipalClassesScreen.tsx` | line 183 |
| `App.tsx` | `screens/principal/PrincipalClassStudentsScreen.tsx` | line 191 |
| `App.tsx` | `screens/principal/PrincipalFinanceScreen.tsx` | line 199 |
| `App.tsx` | `screens/ProfileScreen.tsx` | line 205 |
| `App.tsx` | `screens/principal/PrincipalAcademicsScreen.tsx` | line 207 |
| `App.tsx` | `screens/principal/PrincipalDashboard.tsx` | line 215 |
| `App.tsx` | `screens/StudentRegistrationFormScreen.tsx` | line 219 |
| `App.tsx` | `screens/EditStudentScreen.tsx` | line 221 |
| `App.tsx` | `screens/OldStudentRegistrationFormScreen.tsx` | line 223 |
| `App.tsx` | `screens/principal/PrincipalCreateTeacherScreen.tsx` | line 225 |
| `App.tsx` | `screens/principal/PrincipalTeacherDetailsScreen.tsx` | line 227 |
| `App.tsx` | `screens/parent/ParentChildDetailsScreen.tsx` | line 229 |
| `App.tsx` | `screens/principal/PrincipalParentDetailsScreen.tsx` | line 231 |
| `App.tsx` | `screens/principal/PrincipalCreateAdminScreen.tsx` | line 233 |
| `App.tsx` | `screens/principal/PrincipalAdminsScreen.tsx` | line 235 |
| `App.tsx` | `screens/principal/AdminDetailsScreen.tsx` | line 237 |
| `App.tsx` | `screens/principal/PrincipalCollectFeeScreen.tsx` | line 239 |
| `App.tsx` | `screens/Invoice.tsx` | line 241 |
| `App.tsx` | `screens/principal/PrincipalPendingDuesScreen.tsx` | line 243 |
| `App.tsx` | `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | line 245 |
| `App.tsx` | `screens/principal/PrincipalComplaintsScreen.tsx` | line 247 |
| `App.tsx` | `screens/principal/PrincipalAnnouncementsScreen.tsx` | line 248 |
| `App.tsx` | `screens/principal/ClassDetailsScreen.tsx` | line 250 |
| `App.tsx` | `screens/principal/AcademicYearManagementScreen.tsx` | line 252 |
| `App.tsx` | `screens/principal/ClassManagementScreen.tsx` | line 254 |
| `App.tsx` | `screens/principal/PrincipalClassTeachersScreen.tsx` | line 256 |
| `App.tsx` | `screens/teacher/TeacherMyClassesScreen.tsx` | line 258 |
| `App.tsx` | `screens/teacher/TeacherSectionDetailsScreen.tsx` | line 260 |
| `App.tsx` | `screens/teacher/TeacherSectionStudentsScreen.tsx` | line 262 |
| `App.tsx` | `screens/teacher/TeacherSectionAttendanceScreen.tsx` | line 264 |
| `App.tsx` | `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | line 266 |
| `App.tsx` | `screens/teacher/TeacherMyStudentsScreen.tsx` | line 268 |
| `App.tsx` | `screens/teacher/TeacherMarksEntryScreen.tsx` | line 270 |
| `App.tsx` | `screens/teacher/TeacherMyAttendanceScreen.tsx` | line 272 |
| `App.tsx` | `screens/teacher/TeacherLeaveScreen.tsx` | line 274 |
| `App.tsx` | `screens/teacher/TeacherProfileScreen.tsx` | line 276 |
| `App.tsx` | `screens/teacher/TeacherTimetableScreen.tsx` | line 278 |
| `App.tsx` | `screens/teacher/TeacherAttendanceScreen.tsx` | line 280 |
| `App.tsx` | `screens/principal/PrincipalDefaultersScreen.tsx` | line 282 |
| `App.tsx` | `screens/admin/AdminLeaveApprovals.tsx` | line 284 |
| `App.tsx` | `screens/admin/AdminTeacherAttendance.tsx` | line 286 |
| `App.tsx` | `screens/SectionManagementScreen.tsx` | line 290 |
| `App.tsx` | `screens/principal/PrincipalTimetableManagementScreen.tsx` | line 292 |
| `App.tsx` | `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | line 294 |
| `App.tsx` | `screens/principal/ExamSetupScreen.tsx` | line 296 |
| `App.tsx` | `screens/principal/ExamSubjectsScreen.tsx` | line 298 |
| `App.tsx` | `screens/principal/ExamTimetableScreen.tsx` | line 300 |
| `App.tsx` | `screens/principal/PrincipalResultsScreen.tsx` | line 304 |
| `App.tsx` | `screens/parent/ParentResultsScreen.tsx` | line 306 |
| `App.tsx` | `screens/parent/ParentComplaintScreen.tsx` | line 307 |
| `App.tsx` | `screens/principal/PrincipalReportCardsScreen.tsx` | line 309 |
| `App.tsx` | `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | line 311 |
| `App.tsx` | `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | line 313 |
| `App.tsx` | `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | line 315 |
| `App.tsx` | `screens/teacher/TeacherReportCardsScreen.tsx` | line 317 |
| `App.tsx` | `screens/principal/BulkImportExportScreen.tsx` | line 319 |
| `App.tsx` | `screens/BulkStudentIdCards.tsx` | line 320 |
| `components/AttendanceLeavePrimitives.tsx` | `theme/index.ts` | line 3 |
| `components/ClassList.tsx` | `components/StyledDropDownPicker.tsx` | line 4 |
| `components/ClassList.tsx` | `services/index.ts` | line 8 |
| `components/ClassList.tsx` | `theme/index.ts` | line 9 |
| `components/ConfirmProvider.tsx` | `services/confirmBridge.ts` | line 20 |
| `components/ConfirmProvider.tsx` | `utils/errorUtils.ts` | line 21 |
| `components/CouponForm.tsx` | `services/index.ts` | line 5 |
| `components/CouponForm.tsx` | `types/index.ts` | line 6 |
| `components/CouponForm.tsx` | `theme/index.ts` | line 13 |
| `components/CouponForm.tsx` | `theme/dropdownStyles.ts` | line 14 |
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
| `components/MonthDropdown.tsx` | `components/StyledDropDownPicker.tsx` | line 2 |
| `components/Page.tsx` | `theme/index.ts` | line 3 |
| `components/Page.tsx` | `assets/bookLoader.json` | line 22 |
| `components/Page.tsx` | `assets/error.json` | line 40 |
| `components/ParentAccountOutcomeDialog.tsx` | `types/index.ts` | line 10 |
| `components/ParentAccountOutcomeDialog.tsx` | `theme/index.ts` | line 11 |
| `components/ParentAccountOutcomeDialog.tsx` | `utils/index.ts` | line 12 |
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
| `components/StudentIdCard.tsx` | `services/client.ts` | line 11 |
| `components/StudentIdCard.tsx` | `services/academicYearServices.ts` | line 19 |
| `components/StudentIdCard.tsx` | `services/studentServices.ts` | line 20 |
| `components/StudentIdCard.tsx` | `theme/index.ts` | line 21 |
| `components/StudentIdCard.tsx` | `theme/dropdownStyles.ts` | line 22 |
| `components/StudentList.tsx` | `theme/index.ts` | line 10 |
| `components/StyledDropdownMenu.tsx` | `theme/index.ts` | line 5 |
| `components/StyledDropDownPicker.tsx` | `theme/dropdownStyles.ts` | line 7 |
| `components/TransactionItem.tsx` | `theme/index.ts` | line 5 |
| `components/TransactionItem.tsx` | `types/index.ts` | line 7 |
| `components/TransactionItem.tsx` | `utils/index.ts` | line 12 |
| `components/TransactionItem.tsx` | `components/icon/index.ts` | line 13 |
| `components/WhatsAppFeeReminderCard.tsx` | `components/DateTimePickerField.tsx` | line 5 |
| `components/WhatsAppFeeReminderCard.tsx` | `components/ConfirmProvider.tsx` | line 6 |
| `components/WhatsAppFeeReminderCard.tsx` | `store/index.ts` | line 7 |
| `components/WhatsAppFeeReminderCard.tsx` | `services/principalWhatsAppServices.ts` | line 8 |
| `components/WhatsAppFeeReminderCard.tsx` | `services/principalWhatsAppUtils.ts` | line 9 |
| `components/WhatsAppFeeReminderCard.tsx` | `theme/index.ts` | line 16 |
| `components/WhatsAppServicesSection.tsx` | `services/platformAdminServices.ts` | line 13 |
| `components/WhatsAppServicesSection.tsx` | `services/platformWhatsAppUtils.ts` | line 18 |
| `components/WhatsAppServicesSection.tsx` | `theme/index.ts` | line 24 |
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
| `screens/admin/AdminCommunication.tsx` | `screens/principal/PrincipalAnnouncementsScreen.tsx` | line 2 |
| `screens/admin/AdminDashboard.tsx` | `services/adminServices.ts` | line 19 |
| `screens/admin/AdminDashboard.tsx` | `types/index.ts` | line 20 |
| `screens/admin/AdminDashboard.tsx` | `screens/admin/DashboardModuleCard.tsx` | line 21 |
| `screens/admin/AdminDashboard.tsx` | `navigation/modules.ts` | line 22 |
| `screens/admin/AdminFeatureCard.tsx` | `theme/index.ts` | line 3 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `types/index.ts` | line 11 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `navigation/modules.ts` | line 12 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `theme/index.ts` | line 13 |
| `screens/admin/AdminFeatureMenuScreen.tsx` | `screens/admin/AdminFeatureCard.tsx` | line 14 |
| `screens/admin/AdminFinanceManagement.tsx` | `components/WhatsAppFeeReminderCard.tsx` | line 3 |
| `screens/admin/AdminFinanceManagement.tsx` | `screens/admin/admin.styles.ts` | line 4 |
| `screens/admin/AdminLeaveApprovals.tsx` | `theme/index.ts` | line 3 |
| `screens/admin/AdminLeaveApprovals.tsx` | `services/adminAttendanceLeaveServices.ts` | line 4 |
| `screens/admin/AdminLeaveApprovals.tsx` | `components/AttendanceLeavePrimitives.tsx` | line 5 |
| `screens/admin/AdminLeaveApprovals.tsx` | `components/ConfirmProvider.tsx` | line 6 |
| `screens/admin/AdminModulePlaceholder.tsx` | `screens/admin/admin.styles.ts` | line 3 |
| `screens/admin/AdminReports.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminSchoolSettings.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 5 |
| `screens/admin/AdminSchoolSettings.tsx` | `types/index.ts` | line 6 |
| `screens/admin/AdminStaffManagement.tsx` | `screens/admin/AdminModulePlaceholder.tsx` | line 2 |
| `screens/admin/AdminStudentDetails.tsx` | `types/index.ts` | line 10 |
| `screens/admin/AdminStudentDetails.tsx` | `theme/index.ts` | line 11 |
| `screens/admin/AdminStudentDetails.tsx` | `services/studentServices.ts` | line 12 |
| `screens/admin/AdminStudentDetails.tsx` | `components/StudentIdCard.tsx` | line 13 |
| `screens/admin/AdminStudentDetails.tsx` | `screens/admin/admin.styles.ts` | line 14 |
| `screens/admin/AdminStudentEdit.tsx` | `components/ConfirmProvider.tsx` | line 11 |
| `screens/admin/AdminStudentEdit.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentEdit.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentEdit.tsx` | `services/studentServices.ts` | line 15 |
| `screens/admin/AdminStudentEdit.tsx` | `components/DateTimePickerField.tsx` | line 16 |
| `screens/admin/AdminStudentEdit.tsx` | `screens/admin/admin.styles.ts` | line 17 |
| `screens/admin/AdminStudentManagement.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentManagement.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentManagement.tsx` | `services/studentServices.ts` | line 15 |
| `screens/admin/AdminStudentManagement.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/admin/AdminStudentRegistration.tsx` | `components/ConfirmProvider.tsx` | line 12 |
| `screens/admin/AdminStudentRegistration.tsx` | `types/index.ts` | line 13 |
| `screens/admin/AdminStudentRegistration.tsx` | `theme/index.ts` | line 14 |
| `screens/admin/AdminStudentRegistration.tsx` | `components/DateTimePickerField.tsx` | line 15 |
| `screens/admin/AdminStudentRegistration.tsx` | `services/studentServices.ts` | line 16 |
| `screens/admin/AdminStudentRegistration.tsx` | `components/ParentAccountOutcomeDialog.tsx` | line 17 |
| `screens/admin/AdminStudentRegistration.tsx` | `utils/index.ts` | line 19 |
| `screens/admin/AdminStudentRegistration.tsx` | `screens/admin/admin.styles.ts` | line 25 |
| `screens/admin/AdminTeacherAttendance.tsx` | `services/index.ts` | line 30 |
| `screens/admin/AdminTeacherAttendance.tsx` | `components/ConfirmProvider.tsx` | line 31 |
| `screens/admin/AdminTeacherAttendance.tsx` | `components/DateTimePickerField.tsx` | line 32 |
| `screens/admin/BulkImportScreen.tsx` | `theme/colors.ts` | line 5 |
| `screens/admin/BulkImportScreen.tsx` | `services/bulkImportServices.ts` | line 6 |
| `screens/admin/BulkImportScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/BulkStudentIdCards.tsx` | `services/studentServices.ts` | line 16 |
| `screens/BulkStudentIdCards.tsx` | `services/principalServices.ts` | line 17 |
| `screens/BulkStudentIdCards.tsx` | `services/academicYearServices.ts` | line 18 |
| `screens/BulkStudentIdCards.tsx` | `theme/index.ts` | line 19 |
| `screens/ChangePasswordScreen.tsx` | `components/ConfirmProvider.tsx` | line 20 |
| `screens/ChangePasswordScreen.tsx` | `services/index.ts` | line 21 |
| `screens/ChangePasswordScreen.tsx` | `store/index.ts` | line 22 |
| `screens/ChangePasswordScreen.tsx` | `theme/index.ts` | line 23 |
| `screens/ChangePasswordScreen.tsx` | `types/index.ts` | line 24 |
| `screens/CouponListScreen.tsx` | `components/CouponForm.tsx` | line 14 |
| `screens/CouponListScreen.tsx` | `components/index.ts` | line 18 |
| `screens/CouponListScreen.tsx` | `components/ConfirmProvider.tsx` | line 19 |
| `screens/CouponListScreen.tsx` | `services/index.ts` | line 20 |
| `screens/CouponListScreen.tsx` | `theme/index.ts` | line 21 |
| `screens/CouponListScreen.tsx` | `theme/dropdownStyles.ts` | line 22 |
| `screens/CouponListScreen.tsx` | `types/index.ts` | line 23 |
| `screens/CouponListScreen.tsx` | `utils/index.ts` | line 30 |
| `screens/CreateCouponScreen.tsx` | `components/CouponForm.tsx` | line 6 |
| `screens/CreateCouponScreen.tsx` | `components/index.ts` | line 10 |
| `screens/CreateCouponScreen.tsx` | `services/index.ts` | line 11 |
| `screens/CreateCouponScreen.tsx` | `theme/index.ts` | line 12 |
| `screens/CreateCouponScreen.tsx` | `components/ConfirmProvider.tsx` | line 13 |
| `screens/CreateCouponScreen.tsx` | `types/index.ts` | line 14 |
| `screens/EditStudentScreen.tsx` | `types/index.ts` | line 42 |
| `screens/EditStudentScreen.tsx` | `theme/index.ts` | line 49 |
| `screens/EditStudentScreen.tsx` | `services/studentServices.ts` | line 55 |
| `screens/EditStudentScreen.tsx` | `utils/index.ts` | line 59 |
| `screens/EditStudentScreen.tsx` | `store/index.ts` | line 68 |
| `screens/EditStudentScreen.tsx` | `components/ConfirmProvider.tsx` | line 71 |
| `screens/EditStudentScreen.tsx` | `components/DateTimePickerField.tsx` | line 72 |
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
| `screens/LoginScreen.tsx` | `store/index.ts` | line 42 |
| `screens/LoginScreen.tsx` | `components/ConfirmProvider.tsx` | line 43 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `components/index.ts` | line 20 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `services/studentServices.ts` | line 24 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `theme/index.ts` | line 28 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `types/index.ts` | line 34 |
| `screens/OldStudentRegistrationFormScreen.tsx` | `components/ConfirmProvider.tsx` | line 39 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `types/index.ts` | line 15 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `theme/index.ts` | line 17 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `components/DateTimePickerField.tsx` | line 18 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `services/parentServices.ts` | line 19 |
| `screens/parent/ParentChildDetailsScreen.tsx` | `screens/parent/parentPortalUtils.ts` | line 27 |
| `screens/parent/ParentComplaintScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 10 |
| `screens/parent/ParentComplaintScreen.tsx` | `types/index.ts` | line 13 |
| `screens/parent/ParentComplaintScreen.tsx` | `theme/index.ts` | line 15 |
| `screens/parent/ParentComplaintScreen.tsx` | `services/parentServices.ts` | line 16 |
| `screens/parent/ParentComplaintScreen.tsx` | `screens/parent/parentPortalUtils.ts` | line 24 |
| `screens/parent/ParentComplaintScreen.tsx` | `screens/parent/parentComplaintUtils.ts` | line 25 |
| `screens/parent/parentComplaintUtils.ts` | `services/parentServices.ts` | line 1 |
| `screens/parent/ParentDashboard.tsx` | `types/index.ts` | line 30 |
| `screens/parent/ParentDashboard.tsx` | `theme/index.ts` | line 35 |
| `screens/parent/ParentDashboard.tsx` | `services/parentServices.ts` | line 40 |
| `screens/parent/ParentDashboard.tsx` | `screens/parent/ParentChildDetailsScreen.tsx` | line 46 |
| `screens/parent/parentPortalUtils.ts` | `services/parentServices.ts` | line 1 |
| `screens/parent/ParentResultsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 4 |
| `screens/parent/ParentResultsScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/parent/ParentResultsScreen.tsx` | `services/parentResultsServices.ts` | line 8 |
| `screens/parent/ParentResultsScreen.tsx` | `types/index.ts` | line 9 |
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
| `screens/platform/PlatformAdminDashboard.tsx` | `components/StyledDropdownMenu.tsx` | line 34 |
| `screens/platform/PlatformAdminDashboard.tsx` | `components/index.ts` | line 42 |
| `screens/platform/PlatformAdminDashboard.tsx` | `theme/index.ts` | line 44 |
| `screens/platform/PlatformAdminDashboard.tsx` | `types/index.ts` | line 49 |
| `screens/platform/PlatformAdminDashboard.tsx` | `services/platformAdminServices.ts` | line 54 |
| `screens/platform/PlatformAdminDashboard.tsx` | `store/index.ts` | line 58 |
| `screens/platform/PlatformAdminDashboard.tsx` | `screens/admin/DashboardModuleCard.tsx` | line 59 |
| `screens/platform/PlatformAdminDashboard.tsx` | `components/ConfirmProvider.tsx` | line 60 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `styles/index.ts` | line 6 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `components/ConfirmProvider.tsx` | line 20 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `components/WhatsAppServicesSection.tsx` | line 21 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `types/index.ts` | line 47 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `services/platformAdminServices.ts` | line 52 |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | `theme/index.ts` | line 56 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `components/index.ts` | line 32 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `services/platformAdminServices.ts` | line 36 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `theme/index.ts` | line 40 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `styles/platformSchools.styles.ts` | line 44 |
| `screens/platform/PlatformSchoolsScreen.tsx` | `types/index.ts` | line 46 |
| `screens/principal/AcademicYearManagementScreen.tsx` | `services/index.ts` | line 38 |
| `screens/principal/AcademicYearManagementScreen.tsx` | `components/DateTimePickerField.tsx` | line 41 |
| `screens/principal/AcademicYearManagementScreen.tsx` | `theme/index.ts` | line 43 |
| `screens/principal/AdminDetailsScreen.tsx` | `services/index.ts` | line 34 |
| `screens/principal/AdminDetailsScreen.tsx` | `theme/index.ts` | line 38 |
| `screens/principal/AdminDetailsScreen.tsx` | `types/index.ts` | line 43 |
| `screens/principal/BulkImportExportScreen.tsx` | `services/bulkImportExportServices.ts` | line 7 |
| `screens/principal/BulkImportExportScreen.tsx` | `components/DateTimePickerField.tsx` | line 8 |
| `screens/principal/ClassDetailsScreen.tsx` | `services/classServices.ts` | line 42 |
| `screens/principal/ClassDetailsScreen.tsx` | `services/sectionServices.ts` | line 46 |
| `screens/principal/ClassDetailsScreen.tsx` | `theme/index.ts` | line 52 |
| `screens/principal/ClassDetailsScreen.tsx` | `types/index.ts` | line 58 |
| `screens/principal/ClassDetailsScreen.tsx` | `store/index.ts` | line 63 |
| `screens/principal/ClassManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/principal/ClassManagementScreen.tsx` | `services/classServices.ts` | line 18 |
| `screens/principal/ClassManagementScreen.tsx` | `services/academicYearServices.ts` | line 19 |
| `screens/principal/ExamSetupScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 8 |
| `screens/principal/ExamSetupScreen.tsx` | `components/ConfirmProvider.tsx` | line 9 |
| `screens/principal/ExamSetupScreen.tsx` | `components/DateTimePickerField.tsx` | line 10 |
| `screens/principal/ExamSetupScreen.tsx` | `services/principalExamServices.ts` | line 11 |
| `screens/principal/ExamSubjectsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 4 |
| `screens/principal/ExamSubjectsScreen.tsx` | `services/principalExamSubjectServices.ts` | line 5 |
| `screens/principal/ExamSubjectsScreen.tsx` | `services/principalSubjectServices.ts` | line 6 |
| `screens/principal/ExamSubjectsScreen.tsx` | `components/ConfirmProvider.tsx` | line 8 |
| `screens/principal/ExamTimetableScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 4 |
| `screens/principal/ExamTimetableScreen.tsx` | `services/principalExamTimetableServices.ts` | line 5 |
| `screens/principal/ExamTimetableScreen.tsx` | `services/principalSubjectServices.ts` | line 6 |
| `screens/principal/ExamTimetableScreen.tsx` | `components/ConfirmProvider.tsx` | line 8 |
| `screens/principal/ExamTimetableScreen.tsx` | `components/DateTimePickerField.tsx` | line 9 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `types/index.ts` | line 6 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `theme/index.ts` | line 7 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `store/index.ts` | line 8 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `components/ConfirmProvider.tsx` | line 9 |
| `screens/principal/PrincipalAcademicsScreen.tsx` | `services/academicYearServices.ts` | line 10 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `theme/index.ts` | line 33 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `services/index.ts` | line 39 |
| `screens/principal/PrincipalAdminsScreen.tsx` | `types/index.ts` | line 43 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `components/ConfirmProvider.tsx` | line 11 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `store/index.ts` | line 12 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `services/principalWhatsAppServices.ts` | line 13 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `services/principalWhatsAppUtils.ts` | line 14 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `theme/index.ts` | line 22 |
| `screens/principal/PrincipalAnnouncementsScreen.tsx` | `theme/dropdownStyles.ts` | line 23 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `services/index.ts` | line 36 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `components/DateTimePickerField.tsx` | line 39 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `theme/index.ts` | line 41 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `types/index.ts` | line 47 |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | `store/index.ts` | line 51 |
| `screens/principal/PrincipalClassesScreen.tsx` | `types/index.ts` | line 26 |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/studentServices.ts` | line 35 |
| `screens/principal/PrincipalClassesScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/principal/PrincipalClassesScreen.tsx` | `store/index.ts` | line 45 |
| `screens/principal/PrincipalClassesScreen.tsx` | `services/academicYearServices.ts` | line 49 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/studentServices.ts` | line 26 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `services/sectionServices.ts` | line 27 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `types/index.ts` | line 28 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `store/index.ts` | line 29 |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | `theme/index.ts` | line 30 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `components/ConfirmProvider.tsx` | line 21 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `types/index.ts` | line 39 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `theme/index.ts` | line 43 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `store/index.ts` | line 49 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/academicYearServices.ts` | line 53 |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | `services/sectionServices.ts` | line 57 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `theme/index.ts` | line 40 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `services/index.ts` | line 46 |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | `types/index.ts` | line 51 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 17 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `types/index.ts` | line 20 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `theme/index.ts` | line 22 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `store/index.ts` | line 23 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `services/principalComplaintServices.ts` | line 24 |
| `screens/principal/PrincipalComplaintsScreen.tsx` | `screens/principal/principalComplaintUtils.ts` | line 34 |
| `screens/principal/principalComplaintUtils.ts` | `services/principalComplaintServices.ts` | line 1 |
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
| `screens/principal/PrincipalDefaultersScreen.tsx` | `components/StyledDropDownPicker.tsx` | line 31 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `components/index.ts` | line 36 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `services/index.ts` | line 40 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `theme/index.ts` | line 45 |
| `screens/principal/PrincipalDefaultersScreen.tsx` | `types/index.ts` | line 51 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `services/index.ts` | line 32 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `utils/index.ts` | line 36 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `theme/index.ts` | line 40 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `types/index.ts` | line 46 |
| `screens/principal/PrincipalFinanceScreen.tsx` | `store/index.ts` | line 51 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `types/index.ts` | line 28 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `theme/index.ts` | line 33 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `services/principalServices.ts` | line 38 |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | `components/ConfirmProvider.tsx` | line 45 |
| `screens/principal/PrincipalParentsScreen.tsx` | `theme/index.ts` | line 23 |
| `screens/principal/PrincipalParentsScreen.tsx` | `services/index.ts` | line 29 |
| `screens/principal/PrincipalParentsScreen.tsx` | `types/index.ts` | line 37 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `components/StyledDropDownPicker.tsx` | line 26 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `components/index.ts` | line 45 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `services/index.ts` | line 50 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `theme/index.ts` | line 57 |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | `types/index.ts` | line 63 |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 4 |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `components/ConfirmProvider.tsx` | line 5 |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | `services/principalReportCardAnalyticsServices.ts` | line 6 |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 6 |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/principal/PrincipalReportCardsScreen.tsx` | `services/principalReportCardServices.ts` | line 8 |
| `screens/principal/PrincipalResultsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 4 |
| `screens/principal/PrincipalResultsScreen.tsx` | `components/ConfirmProvider.tsx` | line 5 |
| `screens/principal/PrincipalResultsScreen.tsx` | `services/principalResultsServices.ts` | line 6 |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | `services/principalStudentPerformanceTrendServices.ts` | line 3 |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | `services/performanceTrendExports.ts` | line 4 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `types/index.ts` | line 33 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `services/principalServices.ts` | line 48 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `theme/index.ts` | line 51 |
| `screens/principal/PrincipalStudentsScreen.tsx` | `store/index.ts` | line 57 |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 18 |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | `services/principalSubjectServices.ts` | line 20 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `types/index.ts` | line 25 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `services/authServices.ts` | line 30 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `theme/index.ts` | line 34 |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | `components/ConfirmProvider.tsx` | line 38 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `types/index.ts` | line 9 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `theme/index.ts` | line 30 |
| `screens/principal/PrincipalTeachersScreen.tsx` | `services/principalServices.ts` | line 36 |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 13 |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `services/teacherSubjectMappingServices.ts` | line 14 |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `components/ConfirmProvider.tsx` | line 3 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `components/DateTimePickerField.tsx` | line 4 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 17 |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | `services/principalTimetableServices.ts` | line 19 |
| `screens/ProfileScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/ProfileScreen.tsx` | `services/authServices.ts` | line 28 |
| `screens/ProfileScreen.tsx` | `types/index.ts` | line 32 |
| `screens/PromotionDemotion.tsx` | `components/ConfirmProvider.tsx` | line 10 |
| `screens/PromotionDemotion.tsx` | `components/StyledDropDownPicker.tsx` | line 11 |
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
| `screens/SplashScreen.tsx` | `utils/index.ts` | line 23 |
| `screens/StudentDetails.tsx` | `components/index.ts` | line 47 |
| `screens/StudentDetails.tsx` | `components/StudentIdCard.tsx` | line 50 |
| `screens/StudentDetails.tsx` | `services/index.ts` | line 52 |
| `screens/StudentDetails.tsx` | `services/studentServices.ts` | line 56 |
| `screens/StudentDetails.tsx` | `theme/index.ts` | line 60 |
| `screens/StudentDetails.tsx` | `types/index.ts` | line 66 |
| `screens/StudentDetails.tsx` | `store/index.ts` | line 74 |
| `screens/StudentFeeHistory.tsx` | `components/index.ts` | line 18 |
| `screens/StudentFeeHistory.tsx` | `components/DateTimePickerField.tsx` | line 23 |
| `screens/StudentFeeHistory.tsx` | `services/index.ts` | line 25 |
| `screens/StudentFeeHistory.tsx` | `theme/index.ts` | line 27 |
| `screens/StudentFeeHistory.tsx` | `types/index.ts` | line 33 |
| `screens/StudentRegistration.tsx` | `components/index.ts` | line 17 |
| `screens/StudentRegistration.tsx` | `theme/index.ts` | line 21 |
| `screens/StudentRegistration.tsx` | `types/index.ts` | line 26 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 26 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/ConfirmProvider.tsx` | line 27 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/index.ts` | line 43 |
| `screens/StudentRegistrationFormScreen.tsx` | `components/DateTimePickerField.tsx` | line 49 |
| `screens/StudentRegistrationFormScreen.tsx` | `theme/index.ts` | line 51 |
| `screens/StudentRegistrationFormScreen.tsx` | `types/index.ts` | line 56 |
| `screens/StudentRegistrationFormScreen.tsx` | `services/studentServices.ts` | line 65 |
| `screens/StudentRegistrationFormScreen.tsx` | `utils/index.ts` | line 69 |
| `screens/StudentRegistrationFormScreen.tsx` | `store/index.ts` | line 80 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `components/ConfirmProvider.tsx` | line 28 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `components/DateTimePickerField.tsx` | line 29 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `components/StyledDropDownPicker.tsx` | line 31 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `services/index.ts` | line 38 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `components/index.ts` | line 44 |
| `screens/teacher/StudentAttendanceScreen.tsx` | `theme/index.ts` | line 48 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `types/index.ts` | line 37 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `theme/index.ts` | line 42 |
| `screens/teacher/TeacherAttendanceScreen.tsx` | `services/teacherServices.ts` | line 48 |
| `screens/teacher/TeacherDashboard.tsx` | `types/index.ts` | line 33 |
| `screens/teacher/TeacherDashboard.tsx` | `theme/index.ts` | line 38 |
| `screens/teacher/TeacherDashboard.tsx` | `store/index.ts` | line 44 |
| `screens/teacher/TeacherDashboard.tsx` | `services/teacherServices.ts` | line 47 |
| `screens/teacher/TeacherDashboard.tsx` | `services/index.ts` | line 48 |
| `screens/teacher/TeacherLeaveScreen.tsx` | `components/ConfirmProvider.tsx` | line 14 |
| `screens/teacher/TeacherLeaveScreen.tsx` | `components/DateTimePickerField.tsx` | line 31 |
| `screens/teacher/TeacherLeaveScreen.tsx` | `services/teacherServices.ts` | line 33 |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `components/ConfirmProvider.tsx` | line 16 |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 36 |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | `services/teacherServices.ts` | line 38 |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | `services/teacherServices.ts` | line 27 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `types/index.ts` | line 35 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `theme/index.ts` | line 40 |
| `screens/teacher/TeacherMyClassesScreen.tsx` | `services/teacherServices.ts` | line 46 |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | `types/index.ts` | line 33 |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | `services/teacherServices.ts` | line 38 |
| `screens/teacher/TeacherProfileScreen.tsx` | `components/ConfirmProvider.tsx` | line 15 |
| `screens/teacher/TeacherProfileScreen.tsx` | `services/teacherServices.ts` | line 29 |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `components/StyledDropdownMenu.tsx` | line 6 |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `components/ConfirmProvider.tsx` | line 7 |
| `screens/teacher/TeacherReportCardsScreen.tsx` | `services/teacherReportCardServices.ts` | line 8 |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `components/ConfirmProvider.tsx` | line 22 |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `components/DateTimePickerField.tsx` | line 23 |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | `services/teacherServices.ts` | line 28 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `types/index.ts` | line 39 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `theme/index.ts` | line 44 |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | `services/teacherServices.ts` | line 50 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `types/index.ts` | line 35 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `theme/index.ts` | line 39 |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | `services/teacherServices.ts` | line 45 |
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
| `services/authServices.ts` | `services/client.ts` | line 10 |
| `services/bulkImportExportServices.ts` | `services/client.ts` | line 1 |
| `services/bulkImportServices.ts` | `services/client.ts` | line 2 |
| `services/classServices.ts` | `types/index.ts` | line 1 |
| `services/classServices.ts` | `services/client.ts` | line 12 |
| `services/client.ts` | `services/sessionBridge.ts` | line 8 |
| `services/couponServices.ts` | `types/index.ts` | line 1 |
| `services/couponServices.ts` | `services/client.ts` | line 8 |
| `services/financeServices.ts` | `services/client.ts` | line 1 |
| `services/parentResultsServices.ts` | `services/client.ts` | line 1 |
| `services/parentServices.ts` | `services/client.ts` | line 1 |
| `services/platformAdminServices.ts` | `services/client.ts` | line 1 |
| `services/platformAdminServices.ts` | `services/platformWhatsAppRequestFactory.ts` | line 2 |
| `services/platformWhatsAppUtils.ts` | `services/platformAdminServices.ts` | line 1 |
| `services/principalComplaintServices.ts` | `services/client.ts` | line 1 |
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
| `services/principalWhatsAppServices.ts` | `services/client.ts` | line 1 |
| `services/principalWhatsAppServices.ts` | `services/principalWhatsAppRequestFactory.ts` | line 2 |
| `services/reportServices.ts` | `types/index.ts` | line 1 |
| `services/reportServices.ts` | `services/client.ts` | line 8 |
| `services/sectionServices.ts` | `services/client.ts` | line 1 |
| `services/studentServices.ts` | `types/index.ts` | line 1 |
| `services/studentServices.ts` | `services/client.ts` | line 18 |
| `services/studentServices.ts` | `utils/accountSetupUtils.ts` | line 19 |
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
| `theme/dropdownStyles.ts` | `theme/index.ts` | line 3 |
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
| `utils/accountSetupUtils.ts` | `types/index.ts` | line 1 |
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
