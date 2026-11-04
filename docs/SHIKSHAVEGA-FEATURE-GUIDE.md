# ShikshaVega Feature Guide

## A plain-language guide to the current application

**Purpose of this document:** explain what the present ShikshaVega app can do, in terms that a school owner, principal, office administrator, teacher, parent, or project stakeholder can understand without reading code.

**This is a one-time snapshot of the current codebase.** It describes what is present in the source today. A menu item may be visible while its deeper workflow is still a placeholder or marked as coming soon; those cases are called out explicitly.

### At a glance

ShikshaVega is a school-management application with:

- five user roles;
- 92 screen files;
- 37 service modules for server communication;
- student, class, section, attendance, leave, fee, academic, exam, result, report-card, parent, staff, and school-management workflows;
- mobile and web support through Expo/React Native;
- receipt printing/download behavior for finance workflows;
- role-based access, so each person sees the workspace intended for their job.

## 1. How people use the application

1. A user opens the app.
2. The app restores an existing session, or shows the login page.
3. The user signs in with an email/identifier, password, and school code when required.
4. The app sends the user to the correct dashboard based on their role.
5. Dashboard cards open the relevant management area.
6. Screens load school data, allow permitted changes, show success/error feedback, and return to the dashboard or the previous workflow.

### What the five roles mean

#### Platform administrator

Manages the ShikshaVega platform itself. This person creates schools, sets up principals, monitors school status, and manages school-level lifecycle operations.

#### School administrator

Runs day-to-day school office operations: student records, staff, attendance, leave approvals, fees, classes, parents, reports, and bulk data work.

#### Principal

Runs the academic and administrative life of one school. The principal oversees people, classes, academic years, subjects, exams, results, finance, and school administration.

#### Teacher

Works with assigned classes and students. Teachers can view classes, manage attendance, enter marks, review results, view timetables, request leave, and maintain their profile.

#### Parent

Views linked children and the information the school has published for them, especially child details and published academic results.



## 2. Login, session, and account behavior

### Login

- School users can sign in with school code, email/identifier, and password.
- Platform administrator login can be recognized when no school code is supplied.
- Email format and required fields are checked before the request is sent.
- Password visibility can be toggled.
- Invalid responses, missing access credentials, invalid roles, and failed requests are shown as user-facing feedback.

### Returning to the app

- The splash screen waits for saved login information to finish loading.
- If a valid saved session exists, the user goes to the role dashboard.
- If no valid session exists, the user goes to Login.
- Logout clears the local session and resets navigation so protected screens cannot be reopened with the back button.

### Session safety behavior

- Requests carry the current access credential.
- If the server says that the access credential expired, the app attempts one refresh and retries the original request once.
- Multiple simultaneous expired requests share the same refresh operation.
- If the refresh credential is invalid, the session is cleared and the user is returned to Login.

## 3. Complete feature catalogue by role

### Platform administrator

Manages the ShikshaVega platform itself. This person creates schools, sets up principals, monitors school status, and manages school-level lifecycle operations.

- **Platform dashboard:** See school and user totals, school statuses, and platform-level activity.
- **School directory:** Search, filter, sort, and open registered schools.
- **School onboarding:** Create a school and then create its principal account.
- **School details:** Review school information, principals, counts, subscription dates, and data operations.
- **School lifecycle:** Suspend, reactivate, archive, restore, or permanently delete a school where the available action permits it.
- **Academic-year operations:** Preview and remove academic-year data from a school when supported by the current service.
- **Exports:** Start full-school or academic-year exports and check export status.
- **Platform profile:** View and update the platform administrator profile.

### School administrator

Runs day-to-day school office operations: student records, staff, attendance, leave approvals, fees, classes, parents, reports, and bulk data work.

- **Dashboard:** See operational summary cards, attendance information, and shortcuts into school modules.
- **Student administration:** Register students, search students, open details, edit records, and manage class/section placement.
- **Finance:** Open fee collection, finance management, pending dues, defaulters, transactions, and invoices.
- **Staff administration:** Create teachers, review staff, manage teacher status, and open teacher details.
- **Attendance:** Review teacher attendance and use attendance/calendar workspaces.
- **Leave approvals:** Filter pending, approved, and rejected requests; approve or reject pending requests with remarks.
- **Classes and sections:** Review classes, sections, class students, class teachers, and class configuration.
- **Academic years:** View and manage academic-year information exposed by the app.
- **Parents:** Review parent and family contact information.
- **Bulk import:** Upload onboarding data, validate it, inspect errors, and commit valid data.
- **Reports and communication:** Open the reporting and communication workspaces exposed by the current build.

### Principal

Runs the academic and administrative life of one school. The principal oversees people, classes, academic years, subjects, exams, results, finance, and school administration.

- **People and users:** Manage students, teachers, parents, school admins, and teacher accounts.
- **Classes and sections:** View classes, sections, students, class teachers, and class configuration.
- **Academic years:** Create, review, and manage the academic periods used by school records.
- **Subjects:** Manage subjects and connect subjects to the academic structure.
- **Teacher-subject mapping:** Assign teaching responsibilities to teachers and subjects.
- **Timetables:** Configure the school timetable and exam timetable.
- **Exams:** Create and manage exams, exam subjects, and exam scheduling.
- **Marks and results:** Review results, publish results, and connect marks to exams and subjects.
- **Report cards:** Preview, publish, and analyze report cards.
- **Performance trends:** Review student performance trend information and export supported reports.
- **Attendance and leave:** Review teacher attendance and approve or manage leave requests.
- **Student promotion:** Move students between classes/sections and academic years in bulk.
- **Finance:** Collect fees, review pending dues, inspect defaulters, and open invoices.
- **Bulk data:** Import or export school data using the available bulk-data workflows.
- **Administration:** Open school settings, announcements, complaints, audit logs, and profile areas where available.

### Teacher

Works with assigned classes and students. Teachers can view classes, manage attendance, enter marks, review results, view timetables, request leave, and maintain their profile.

- **My classes:** View assigned classes and sections.
- **My students:** View students belonging to assigned teaching areas.
- **Attendance:** Take and view attendance for assigned sections and inspect student attendance history.
- **Assignments:** Open the assignment area exposed from the teacher dashboard.
- **Exams and marks:** Enter or manage marks for students.
- **Results:** View students' academic results.
- **Reports:** Open teacher report and report-card workspaces.
- **Timetable:** View the teacher timetable.
- **My attendance:** View the teacher's own attendance.
- **Leave:** View and manage the teacher's leave requests.
- **Profile:** View and update teacher profile information.
- **Performance trends:** Review student performance trends where the route is available.

### Parent

Views linked children and the information the school has published for them, especially child details and published academic results.

- **Parent dashboard:** See the parent account and all linked children.
- **Child details:** Open a child record with class, section, admission, status, and relationship details.
- **Published results:** Choose a child and published exam, then view totals, percentages, and subject-wise marks.
- **Account/profile access:** Use the profile and account navigation exposed by the current build.



## 4. End-to-end user journeys

### Platform administrator journey

**Dashboard → Schools → School details → school operations**

1. Review platform totals and school statuses.
2. Open the school directory.
3. Search, filter, or sort schools.
4. Open one school to review its contact information, principal, counts, plan, dates, and available operations.
5. Create or update a principal, change school status, archive/restore, delete, or start an export when those actions are available.

### School administrator journey

**Dashboard → module → record list → record details → action**

1. Choose Students, Finance, Staff, Attendance, Classes, Parents, Academic Years, Reports, or Bulk Import.
2. Find the relevant person, class, section, fee record, or request.
3. Open its details.
4. Perform the allowed action: register, edit, collect, approve, reject, assign, import, export, or review.
5. Use confirmation prompts for destructive or irreversible actions.

### Principal journey

**Dashboard → academic year → classes/subjects/exams → marks/results/report cards**

1. Select the academic year that should scope the work.
2. Configure classes, sections, subjects, class teachers, and teacher-subject assignments.
3. Create exams, choose subjects, and configure exam timetables.
4. Review marks and results.
5. Publish results/report cards when they are ready for viewers.
6. Use analytics and performance trends to inspect outcomes.
7. Separately manage people, attendance, leave, finance, promotion, imports/exports, and school administration.

### Teacher journey

**Dashboard → My classes → section → students → attendance/marks/results**

1. Open assigned classes.
2. Select a section.
3. View the students in that section.
4. Take attendance or open an individual attendance history.
5. Enter marks or review results.
6. View timetable, reports, own attendance, leave, and profile.

### Parent journey

**Dashboard → child → published result**

1. View all children linked to the parent account.
2. Open a child to see class, section, admission, relationship, and status information.
3. Choose a child and an exam with published results.
4. Review total marks, percentage, and subject-wise marks.
5. If no result has been published, the app clearly says that results are not available yet.

## 5. Detailed feature areas

### Student management

Student workflows cover registration, old-student registration, editing, details, class/section placement, siblings, student search/listing, promotion/demotion, fee history, payment, invoice generation, and student-specific attendance history. The student admission number is a key lookup value in fee and student screens.

### Classes and sections

The class structure is class → section → students. Screens can show class details, section membership, student counts, class teachers, available teachers, section creation/copying, teacher assignment, removal, and deletion where the current screen exposes the operation.

### Attendance and leave

Attendance is available at school, teacher, section, and individual-student levels depending on the role. Leave screens show request status and support approval/rejection where the user is authorized. The administrator approval screen supports Pending, Approved, and Rejected filters and remarks.

### Finance and receipts

Finance features include fee collection, payment forms, transactions, pending dues, defaulters, student fee history, invoice/receipt viewing, printing, and web download behavior. The invoice screen supports normal and thermal-style receipt output paths.

### Academic management

Academic-year selection scopes classes, subjects, exams, timetables, results, report cards, analytics, and performance trends. This prevents records from different school years being mixed together.

### Exam, marks, results, and report cards

The principal flow includes exam setup, exam subjects, exam timetable, results, result publication, report-card preview/publication, analytics, and performance trends. Teachers have marks, results, report-card, and trend views appropriate to their assigned students.

### Bulk import and export

Bulk workflows support selecting a module, choosing/uploading a file, validating rows, viewing valid/invalid counts and row errors, committing valid data, downloading templates, and exporting available module data. The current UI intentionally prevents committing when validation reports invalid rows.

### School and platform administration

Platform-level screens manage school onboarding, principals, school status, plans/dates, archive/restore/delete operations, data-operation previews, and exports. School-level screens expose settings, announcements, complaints, audit-log, communication, reports, staff, and profile areas according to the current route surface.

## 6. Screen-by-screen guide

The following inventory includes every current `screens/` TypeScript/TSX file. “Implemented” means the source contains a screen/workflow surface; “placeholder” means the source explicitly contains a placeholder, planned operation, or coming-soon behavior.

| Screen file | Intended user | What a non-coder should understand | Current state | Data area |
|---|---|---|---|---|
| `screens/admin/AdminAttendanceCalendar.tsx` | School administrator | Workspace for admin attendance calendar. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminCommunication.tsx` | School administrator | Workspace for admin communication. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminDashboard.tsx` | School administrator | Workspace for admin. Visible areas include Loading admin dashboard..., Unable to load dashboard, loadDashboard()} > Tap here to retry, SCHOOL ADMINISTRATION. The code provides controls that refreshes information, imports data. | Implemented screen or workflow surface | `../../services/adminServices` |
| `screens/admin/AdminFeatureCard.tsx` | School administrator | Workspace for admin feature card. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/admin/AdminFeatureMenuScreen.tsx` | School administrator | Workspace for admin feature menu. Visible areas include SCHOOL ADMINISTRATION, Admin Workspace, Manage your school operations from one place., Administration tools. The code provides controls that exports data. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/admin/AdminFinanceManagement.tsx` | School administrator | Workspace for admin finance management. Visible areas include Finance Management, Collections, pending fees, payments and financial reports, Planned finance operations. The code provides controls that exports data. | Menu/workspace present; operations are planned in the current UI | `Local screen state and navigation` |
| `screens/admin/AdminLeaveApprovals.tsx` | School administrator | Workspace for admin leave approvals. Visible areas include Leave Approvals, Review teacher and staff leave requests. The code provides controls that approves requests, rejects requests. | Implemented screen or workflow surface | `../../services/adminAttendanceLeaveServices` |
| `screens/admin/AdminModulePlaceholder.tsx` | School administrator | Workspace for admin module placeholder. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminReports.tsx` | School administrator | Workspace for admin reports. The code provides controls that exports data. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminSchoolSettings.tsx` | School administrator | Workspace for admin school settings. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminStaffManagement.tsx` | School administrator | Workspace for admin staff management. | Partially implemented or placeholder entry | `Local screen state and navigation` |
| `screens/admin/AdminStudentDetails.tsx` | School administrator | Workspace for admin student details. Visible areas include No student details available., Student Details. | Implemented screen or workflow surface | `../../services/studentServices` |
| `screens/admin/AdminStudentEdit.tsx` | School administrator | Workspace for admin student edit. Visible areas include Edit Student, Save Changes. | Implemented screen or workflow surface | `../../services/studentServices` |
| `screens/admin/AdminStudentManagement.tsx` | School administrator | Workspace for admin student management. Visible areas include View, Edit, Student Administration, Manage student records and enrollment data. The code provides controls that searches or filters records. | Implemented screen or workflow surface | `../../services/studentServices` |
| `screens/admin/AdminStudentRegistration.tsx` | School administrator | Workspace for admin student registration. Visible areas include No options returned; use the text field below., Add Student, Create a student record from the admin portal., Create student. | Implemented screen or workflow surface | `../../services/studentServices` |
| `screens/admin/AdminTeacherAttendance.tsx` | School administrator | Workspace for admin teacher attendance. Visible areas include Teacher Attendance, Manage daily attendance for all teachers, Attendance Date, Attendance Summary. The code provides controls that saves or changes information, refreshes information. | Implemented screen or workflow surface | `../../services` |
| `screens/admin/BulkImportScreen.tsx` | School administrator | Workspace for bulk import. Visible areas include Bulk Import, Upload onboarding data and validate it before saving., Validation Summary, Confirm Import. The code provides controls that imports data. | Implemented screen or workflow surface | `../../services/bulkImportServices` |
| `screens/admin/DashboardModuleCard.tsx` | School administrator | Workspace for dashboard module card. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/CouponListScreen.tsx` | Shared | Workspace for coupon list. Visible areas include Student details. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../services, ../services/studentServices` |
| `screens/CreateCouponScreen.tsx` | Shared | Workspace for create coupon. | Implemented screen or workflow surface | `../services` |
| `screens/EditStudentScreen.tsx` | Shared | Workspace for edit student. Visible areas include Principal, Profile, View principal profile, Logout. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../services/studentServices` |
| `screens/HomeScreen.tsx` | Shared | Workspace for home. Visible areas include Session not found, Loading dashboard.... | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/Invoice.tsx` | Shared | Workspace for invoice. Visible areas include PAYMENT RECEIPT, Student Details, Payment Details, Total Paid. The code provides controls that prints or downloads a receipt/report. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/LoginScreen.tsx` | Shared | Workspace for login. The code provides controls that saves or changes information, rejects requests. | Implemented screen or workflow surface | `../services` |
| `screens/OldStudentRegistrationFormScreen.tsx` | Shared | Workspace for old student registration form. | Implemented screen or workflow surface | `../services/studentServices` |
| `screens/parent/ParentChildDetailsScreen.tsx` | Parent | Workspace for parent child details. Visible areas include Child information unavailable, We couldn't load the selected student's information., Child Dashboard, Student information. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/parent/ParentDashboard.tsx` | Parent | Workspace for parent. Visible areas include Loading Parent Dashboard, Fetching your children's information..., Unable to load dashboard, We couldn't load your parent dashboard. Please try again.. The code provides controls that loads information. | Implemented screen or workflow surface | `../../services/parentServices` |
| `screens/parent/ParentResultsScreen.tsx` | Parent | Workspace for parent results. Visible areas include Loading results..., Academic Results, Published exam marks for your linked child accounts., Student. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/parentResultsServices` |
| `screens/platform/AdminProfileScreen.tsx` | Platform administrator | Workspace for admin profile. Visible areas include Loading profile..., Profile unavailable, My Profile. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/authServices` |
| `screens/platform/CreatePrincipalScreen.tsx` | Platform administrator | Workspace for create principal. Visible areas include Create Principal, Set up the administrator account for this school., CREATING ACCOUNT FOR, Password strength. The code provides controls that deletes records after confirmation. | Implemented screen or workflow surface | `../../services/platformAdminServices` |
| `screens/platform/CreateSchoolScreen.tsx` | Platform administrator | Workspace for create school. Visible areas include Create School, Add a new school and configure its platform access., Review, Check the configuration before creating the school.. The code provides controls that deletes records after confirmation. | Implemented screen or workflow surface | `../../services/platformAdminServices` |
| `screens/platform/PlatformAdminDashboard.tsx` | Platform administrator | Workspace for platform admin. Visible areas include PRINCIPAL, View School, School Platform, Platform Administration. The code provides controls that loads information, searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/platformAdminServices` |
| `screens/platform/PlatformAdminSchoolDetails.tsx` | Platform administrator | Workspace for platform admin school details. Visible areas include Loading school, Fetching the latest school information..., Unable to load school, We couldn't retrieve this school's information right now.. The code provides controls that loads information, refreshes information, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/platformAdminServices` |
| `screens/platform/PlatformSchoolsScreen.tsx` | Platform administrator | Workspace for platform schools. Visible areas include Principal, Open ›, Schools, Manage subscriptions, people, and school operations.. The code provides controls that loads information, searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/platformAdminServices` |
| `screens/principal/AcademicYearManagementScreen.tsx` | Principal | Workspace for academic year management. Visible areas include No Current Academic Year, Create an academic year and set it as current., AY, CURRENT ACADEMIC YEAR. The code provides controls that loads information, saves or changes information, refreshes information, rejects requests. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/AdminDetailsScreen.tsx` | Principal | Workspace for admin details. Visible areas include Loading admin details..., Admin not found, Unable to load the selected administrator., Admin Details. The code provides controls that loads information, saves or changes information. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/BulkImportExportScreen.tsx` | Principal | Workspace for bulk import export. Visible areas include Bulk Import & Export, Add one teacher / staff member, Import preview, Column mapping (change any detected mapping below). The code provides controls that searches or filters records, exports data, imports data. | Implemented screen or workflow surface | `../../services/bulkImportExportServices` |
| `screens/principal/ClassDetailsScreen.tsx` | Principal | Workspace for class details. Visible areas include Session not found., You are not authorized to access this screen., Create Section, Principal Administration. The code provides controls that loads information, saves or changes information, searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/classServices, ../../services/sectionServices` |
| `screens/principal/ClassManagementScreen.tsx` | Principal | Workspace for class management. Visible areas include Completed, Total Annual Fee, Edit, Delete. The code provides controls that refreshes information, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/academicYearServices, ../../services/classServices` |
| `screens/principal/ExamSetupScreen.tsx` | Principal | Workspace for exam setup. Visible areas include Exam Setup, Loading exams…, No exams found, Create an exam for this academic year to get started.. The code provides controls that searches or filters records, publishes results or report cards, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/principalExamServices` |
| `screens/principal/ExamSubjectsScreen.tsx` | Principal | Workspace for exam subjects. Visible areas include Loading exam subjects…, Exam Subjects, No assignments found, Choose an exam and class, then assign a subject.. The code provides controls that searches or filters records, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/principalExamSubjectServices, ../../services/principalSubjectServices` |
| `screens/principal/ExamTimetableScreen.tsx` | Principal | Workspace for exam timetable. Visible areas include No academic year was provided., Loading exam timetable…, Exam Timetable, No timetable entries. The code provides controls that searches or filters records, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/principalExamTimetableServices, ../../services/principalSubjectServices` |
| `screens/principal/PrincipalAcademicsScreen.tsx` | Principal | Workspace for principal academics. Visible areas include Open module, Principal Administration, Academic Dashboard, PRINCIPAL. | Implemented screen or workflow surface | `../../services/academicYearServices` |
| `screens/principal/PrincipalAdminsScreen.tsx` | Principal | Workspace for principal admins. Visible areas include Loading admins..., Unable to load admins, Please try again later., Password change required. The code provides controls that loads information, searches or filters records. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalAttendanceDashboardScreen.tsx` | Principal | Workspace for principal attendance. Visible areas include Attendance, Principal Administration, School-wide attendance overview, ATTENDANCE DATE. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalClassesScreen.tsx` | Principal | Workspace for principal classes. Visible areas include View students, Classes, Loading classes..., Principal Administration. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../../services/academicYearServices, ../../services/studentServices` |
| `screens/principal/PrincipalClassStudentsScreen.tsx` | Principal | Workspace for principal class students. Visible areas include Session not found., You are not authorized to access this screen., SECTION MANAGEMENT, Students. The code provides controls that loads information, saves or changes information, searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/sectionServices, ../../services/studentServices` |
| `screens/principal/PrincipalClassTeachersScreen.tsx` | Principal | Workspace for principal class teachers. Visible areas include Session not found., You are not authorized to access Class Teachers., Class Teachers, Assign and manage class teachers. The code provides controls that searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/academicYearServices, ../../services/sectionServices` |
| `screens/principal/PrincipalCollectFeeScreen.tsx` | Principal | Workspace for principal collect fee. Visible areas include Collect Fee, Record a student fee payment, Find Student, Student. The code provides controls that saves or changes information, searches or filters records, rejects requests. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalCreateAdminScreen.tsx` | Principal | Workspace for principal create admin. Visible areas include Create School Admin, Create an administrator account for your school, Account Information, Employment Information. The code provides controls that saves or changes information. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalCreateTeacherScreen.tsx` | Principal | Workspace for principal create teacher. Visible areas include Create Teacher, Create a teacher login account, Teacher Details, Employment Information. | Implemented screen or workflow surface | `../../services/principalServices` |
| `screens/principal/PrincipalDashboard.tsx` | Principal | Workspace for principal. Visible areas include Session not found., You are not authorized to access the Principal Dashboard., Principal Administration, Principal. The code provides controls that searches or filters records, exports data, imports data. | Partially implemented or placeholder entry | `../../services, ../../services/principalServices` |
| `screens/principal/PrincipalDefaultersScreen.tsx` | Principal | Workspace for principal defaulters. Visible areas include Total Pending, Pending breakdown, Tuition, Textbook. The code provides controls that refreshes information, prints or downloads a receipt/report, exports data, imports data. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalFinanceScreen.tsx` | Principal | Workspace for principal finance. Visible areas include Finance, Financial Management, Principal Administration, Finance Overview. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalParentDetailsScreen.tsx` | Principal | Workspace for principal parent details. Visible areas include Parent Account, Account Information, Children, No students linked to this parent account.. | Implemented screen or workflow surface | `../../services/principalServices` |
| `screens/principal/PrincipalParentsScreen.tsx` | Principal | Workspace for principal parents. Visible areas include No students linked, View parent details, Loading parents..., Unable to load parents. The code provides controls that loads information, searches or filters records. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalPendingDuesScreen.tsx` | Principal | Workspace for principal pending dues. Visible areas include Total Fee, Pending, Pending Breakdown, Tuition. The code provides controls that refreshes information, prints or downloads a receipt/report, exports data, imports data. | Implemented screen or workflow surface | `../../services` |
| `screens/principal/PrincipalReportCardAnalyticsScreen.tsx` | Principal | Workspace for principal report card analytics. Visible areas include Loading report-card analytics…, Report Card Analytics, Exam, Class. The code provides controls that refreshes information, exports data. | Implemented screen or workflow surface | `../../services/principalReportCardAnalyticsServices` |
| `screens/principal/PrincipalReportCardsScreen.tsx` | Principal | Workspace for principal report cards. Visible areas include Loading report cards…, Report Card Management, Exam, Class. The code provides controls that refreshes information, prints or downloads a receipt/report, publishes results or report cards, exports data. | Implemented screen or workflow surface | `../../services/principalReportCardServices` |
| `screens/principal/PrincipalResultsScreen.tsx` | Principal | Workspace for principal results. Visible areas include Loading result management..., Result Management, Review finalized marks and control parent visibility., Exam. The code provides controls that refreshes information, publishes results or report cards. | Implemented screen or workflow surface | `../../services/principalResultsServices` |
| `screens/principal/PrincipalStudentPerformanceTrendsScreen.tsx` | Principal | Workspace for principal student performance trends. Visible areas include Student Performance Trends, Compare published exam results across the selected academic year., Class, Student (optional). The code provides controls that exports data. | Implemented screen or workflow surface | `../../services/performanceTrendExports, ../../services/principalStudentPerformanceTrendServices` |
| `screens/principal/PrincipalStudentsScreen.tsx` | Principal | Workspace for principal students. Visible areas include Session not found., Principal, Profile, View your principal profile. The code provides controls that loads information, searches or filters records, refreshes information, prints or downloads a receipt/report, imports data. | Implemented screen or workflow surface | `../../services/principalServices` |
| `screens/principal/PrincipalSubjectManagementScreen.tsx` | Principal | Workspace for principal subject management. Visible areas include Manage class subjects, Subjects shown, Optional, Academic year required. The code provides controls that searches or filters records, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/principalSubjectServices` |
| `screens/principal/PrincipalTeacherDetailsScreen.tsx` | Principal | Workspace for principal teacher details. Visible areas include Account Information, Employment Information, Login Information, Account Actions. | Implemented screen or workflow surface | `../../services/authServices` |
| `screens/principal/PrincipalTeachersScreen.tsx` | Principal | Workspace for principal teachers. Visible areas include Loading teachers..., SCHOOL MANAGEMENT, Teachers, Manage and view all teachers in your school. The code provides controls that loads information, searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/principalServices` |
| `screens/principal/PrincipalTeacherSubjectMappingScreen.tsx` | Principal | Workspace for principal teacher subject mapping. Visible areas include Loading mapping options…, ACADEMIC YEAR, Assign the right teacher, Link an active teacher to a subject within a specific class section.. The code provides controls that searches or filters records, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/teacherSubjectMappingServices` |
| `screens/principal/PrincipalTimetableManagementScreen.tsx` | Principal | Workspace for principal timetable management. Visible areas include Loading timetable options…, Timetable could not be loaded, Timetable Management, Manage class periods, subjects, and teacher assignments.. The code provides controls that searches or filters records, deletes records after confirmation. | Implemented screen or workflow surface | `../../services/principalTimetableServices` |
| `screens/ProfileScreen.tsx` | Shared | Workspace for profile. Visible areas include Loading profile..., Profile unavailable, My Profile. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../services/authServices` |
| `screens/PromotionDemotion.tsx` | Shared | Workspace for promotion demotion. Visible areas include Loading current academic year..., Promotion / Demotion, Source Academic Year, A valid source academic year is required.. The code provides controls that loads information, refreshes information, rejects requests. | Implemented screen or workflow surface | `../services/academicYearServices, ../services/studentServices` |
| `screens/SectionManagementScreen.tsx` | Shared | Workspace for section management. Visible areas include Loading academic years..., Section Management, Manage sections for each academic year., Academic year. The code provides controls that loads information, saves or changes information, searches or filters records, refreshes information, deletes records after confirmation. | Implemented screen or workflow surface | `../services/academicYearServices, ../services/classServices, ../services/sectionServices` |
| `screens/SplashScreen.tsx` | Shared | Workspace for splash. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/StudentDetails.tsx` | Shared | Workspace for student details. Visible areas include Principal, Profile, View your principal profile, Logout. The code provides controls that loads information, refreshes information, deletes records after confirmation. | Implemented screen or workflow surface | `../services, ../services/studentServices` |
| `screens/StudentFeeHistory.tsx` | Shared | Workspace for student fee history. Visible areas include OR. | Implemented screen or workflow surface | `../services` |
| `screens/StudentRegistration.tsx` | Shared | Workspace for student registration. Visible areas include Student Registration, Register a student in your school, Register a student who is joining the school for the first time.. | Implemented screen or workflow surface | `Local screen state and navigation` |
| `screens/StudentRegistrationFormScreen.tsx` | Shared | Workspace for student registration form. Visible areas include Principal, Profile, View principal profile, Logout. The code provides controls that loads information, refreshes information. | Implemented screen or workflow surface | `../services/studentServices` |
| `screens/teacher/StudentAttendanceScreen.tsx` | Teacher | Workspace for student attendance. Visible areas include Current Status, Student Attendance, Mark daily attendance for students, ACADEMIC YEAR. The code provides controls that loads information, saves or changes information, refreshes information. | Implemented screen or workflow surface | `../../services` |
| `screens/teacher/TeacherAttendanceScreen.tsx` | Teacher | Workspace for teacher attendance. Visible areas include TEACHING, Attendance, Mark and view attendance for your assigned classes., ACADEMIC YEAR. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherDashboard.tsx` | Teacher | Workspace for teacher. Visible areas include Session not found., You are not authorized to access the Teacher Dashboard., Quick Access, Teacher Portal. | Partially implemented or placeholder entry | `../../services, ../../services/teacherServices` |
| `screens/teacher/TeacherLeaveScreen.tsx` | Teacher | Workspace for teacher leave. Visible areas include Loading leave requests..., Leave Management, Apply and track your leave, Leave History. The code provides controls that refreshes information, approves requests, rejects requests. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherMarksEntryScreen.tsx` | Teacher | Workspace for teacher marks entry. Visible areas include Loading marks entry..., Marks Entry, Select Exam & Class, Loading students.... The code provides controls that searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherMyAttendanceScreen.tsx` | Teacher | Workspace for teacher my attendance. Visible areas include Loading your attendance..., My Attendance, Today's Attendance, Monthly attendance. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherMyClassesScreen.tsx` | Teacher | Workspace for teacher my classes. Visible areas include TEACHING, My Classes, View the classes, sections and subjects assigned to you., ACADEMIC YEAR. The code provides controls that searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherMyStudentsScreen.tsx` | Teacher | Workspace for teacher my students. Visible areas include Loading students..., Unable to load students, My Students, Classes. The code provides controls that searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherProfileScreen.tsx` | Teacher | Workspace for teacher profile. Visible areas include Loading profile..., Profile unavailable, My Profile, Personal Information. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherReportCardsScreen.tsx` | Teacher | Workspace for teacher report cards. Visible areas include Loading report cards…, Class Teacher · Report Cards, Exam, Assigned class / section. The code provides controls that refreshes information, prints or downloads a receipt/report, exports data. | Implemented screen or workflow surface | `../../services/teacherReportCardServices` |
| `screens/teacher/TeacherSectionAttendanceScreen.tsx` | Teacher | Workspace for teacher section attendance. Visible areas include Loading attendance..., Unable to load attendance, Retry, Student Attendance. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherSectionDetailsScreen.tsx` | Teacher | Workspace for teacher section details. Visible areas include Loading section..., Unable to load section, Try Again, My Classes. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherSectionStudentsScreen.tsx` | Teacher | Workspace for teacher section students. Visible areas include STUDENTS, Students, Academic Year, filtered. The code provides controls that searches or filters records, refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherStudentAttendanceHistoryScreen.tsx` | Teacher | Workspace for teacher student attendance history. Visible areas include Loading attendance history..., Attendance History, Academic Year, Attendance. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/teacher/TeacherStudentPerformanceTrendsScreen.tsx` | Teacher | Workspace for teacher student performance trends. Visible areas include My Class Performance Trends, Review trends only for classes and sections assigned to you as class teacher., Class, Student (optional). The code provides controls that exports data. | Implemented screen or workflow surface | `../../services/performanceTrendExports, ../../services/teacherStudentPerformanceTrendServices` |
| `screens/teacher/TeacherTimetableScreen.tsx` | Teacher | Workspace for teacher timetable. Visible areas include Loading timetable..., My Timetable, Weekly Schedule, TODAY. The code provides controls that refreshes information. | Implemented screen or workflow surface | `../../services/teacherServices` |
| `screens/ThermalPrinter.tsx` | Shared | Workspace for thermal printer. The code provides controls that prints or downloads a receipt/report. | Implemented screen or workflow surface | `Local screen state and navigation` |

## 7. Navigation and screen relationships

### Main relationships

- **Role → dashboard:** Login routes each role to its own dashboard.
- **Dashboard → module:** Dashboard cards are the entry points to feature areas.
- **Academic year → academic records:** The selected year scopes classes, subjects, exams, timetables, results, and report cards.
- **Class → section → student:** A student belongs to a section, and a section belongs to a class.
- **Student → finance:** Student identity connects details, fees, transactions, dues, defaulter views, and invoices.
- **Teacher → class/section:** Teacher screens receive the relevant class or section so attendance and students are correctly scoped.
- **Parent → child → published exam:** Parent results are selected through linked child accounts and published exams.

### Route names used by the current build

| Route name in the app | Value used internally |
|---|---|
| `Home` | `Home` |
| `Login` | `Login` |
| `Signup` | `Signup` |
| `CreateCoupon` | `CreateCoupon` |
| `CouponList` | `CouponList` |
| `AdminList` | `AdminList` |
| `StudentRegistrationForm` | `StudentRegistrationForm` |
| `OldStudentRegistrationFormScreen` | `OldStudentRegistrationFormScreen` |
| `ClassFeeForm` | `ClassFeeForm` |
| `PercentageUnpaidFee` | `PercentageUnpaidFee` |
| `MonthOrDateFeeHistory` | `MonthOrDateFeeHistory` |
| `StudentFeeHistory` | `StudentFeeHistory` |
| `StudentDetails` | `StudentDetails` |
| `Invoice` | `Invoice` |
| `Payment` | `Payment` |
| `SplashScreen` | `SplashScreen` |
| `PrincipalDashboard` | `PrincipalDashboard` |
| `PrincipalStudents` | `PrincipalStudents` |
| `PrincipalTeachers` | `PrincipalTeachers` |
| `PrincipalParents` | `PrincipalParents` |
| `PrincipalClasses` | `PrincipalClasses` |
| `PrincipalClassStudents` | `PrincipalClassStudents` |
| `PrincipalFinance` | `PrincipalFinance` |
| `PrincipalAcademics` | `PrincipalAcademics` |
| `EditStudent` | `EditStudent` |
| `StudentRegistration` | `StudentRegistration` |
| `PlatformSchools` | `PlatformSchools` |
| `PlatformAdminDashboard` | `PlatformAdminDashboard` |
| `PlatformAdminCreateSchool` | `PlatformAdminCreateSchool` |
| `AdminDashboard` | `AdminDashboard` |
| `TeacherDashboard` | `TeacherDashboard` |
| `ParentDashboard` | `ParentDashboard` |
| `PlatformAdminCreatePrincipal` | `PlatformAdminCreatePrincipal` |
| `PlatformAdminSchoolDetails` | `PlatformAdminSchoolDetails` |
| `PrincipalCreateTeacher` | `PrincipalCreateTeacher` |
| `PrincipalTeacherDetails` | `PrincipalTeacherDetails` |
| `ParentChildDetails` | `ParentChildDetails` |
| `PrincipalParentDetails` | `PrincipalParentDetails` |
| `PrincipalCreateAdmin` | `PrincipalCreateAdmin` |
| `Principaladmin` | `Principaladmin` |
| `PrincipalAdminDetails` | `PrincipalAdminDetails` |
| `PrincipalFeeCollection` | `PrincipalFeeCollection` |
| `PrincipalPendingDues` | `PrincipalPendingDues` |
| `PrincipalDefaulterStudents` | `PrincipalDefaulterStudents` |
| `PrincipalAttendanceDashboard` | `PrincipalAttendanceDashboard` |
| `PrincipalClassDetails` | `PrincipalClassDetails` |
| `PrincipalAcademicYearManagement` | `PrincipalAcademicYearManagement` |
| `ClassManagement` | `ClassManagement` |
| `PrincipalClassTeachers` | `PrincipalClassTeachers` |
| `PromotionDemotion` | `PromotionDemotion` |
| `Students` | `PrincipalStudents` |
| `Teachers` | `PrincipalTeachers` |
| `Parents` | `PrincipalParents` |
| `Classes` | `PrincipalClasses` |
| `ClassStudents` | `PrincipalClassStudents` |
| `ClassDetails` | `PrincipalClassDetails` |
| `ClassTeachers` | `PrincipalClassTeachers` |
| `ClassConfiguration` | `ClassManagement` |
| `AcademicYears` | `PrincipalAcademicYearManagement` |
| `Academics` | `PrincipalAcademics` |
| `Finance` | `PrincipalFinance` |
| `FeeCollection` | `PrincipalFeeCollection` |
| `PendingDues` | `PrincipalPendingDues` |
| `Defaulters` | `PrincipalDefaulterStudents` |
| `Attendance` | `PrincipalAttendanceDashboard` |
| `CreateTeacher` | `PrincipalCreateTeacher` |
| `RegisterStudent` | `RegisterStudent` |
| `TeacherTimetable` | `TeacherTimetable` |
| `TeacherProfile` | `TeacherProfile` |
| `TeacherMyClasses` | `TeacherMyClasses` |
| `TeacherMyStudents` | `TeacherMyStudents` |
| `TeacherClassDetails` | `TeacherClassDetails` |
| `TeacherSectionDetails` | `TeacherSectionDetails` |
| `TeacherSectionStudents` | `TeacherSectionStudents` |
| `TeacherSectionAttendance` | `TeacherSectionAttendance` |
| `TeacherStudentAttendanceHistory` | `TeacherStudentAttendanceHistory` |
| `TeacherMarksEntry` | `TeacherMarksEntry` |
| `TeacherMyAttendance` | `TeacherMyAttendance` |
| `TeacherLeave` | `TeacherLeave` |
| `TeacherAttendance` | `TeacherAttendance` |
| `TeacherReports` | `TeacherReports` |
| `SectionManagement` | `SectionManagement` |
| `BulkImport` | `BulkImport` |
| `AdminFeatureMenu` | `AdminFeatureMenu` |
| `AdminStudentManagement` | `AdminStudentManagement` |
| `AdminStudentRegistration` | `AdminStudentRegistration` |
| `AdminStudentDetails` | `AdminStudentDetails` |
| `AdminStudentEdit` | `AdminStudentEdit` |
| `AdminTeacherAttendance` | `AdminTeacherAttendance` |
| `AdminLeaveApprovals` | `AdminLeaveApprovals` |
| `AdminFinanceManagement` | `AdminFinanceManagement` |
| `AdminStaffManagement` | `AdminStaffManagement` |
| `AdminAttendanceCalendar` | `AdminAttendanceCalendar` |
| `AdminCommunication` | `AdminCommunication` |
| `AdminSchoolSettings` | `AdminSchoolSettings` |
| `AdminReports` | `AdminReports` |
| `ProfileScreen` | `ProfileScreen` |
| `AdminProfileScreen` | `AdminProfileScreen` |
| `PrincipalSubjectManagement` | `PrincipalSubjectManagement` |
| `PrincipalTeacherSubjectMapping` | `PrincipalTeacherSubjectMapping` |
| `PrincipalTimetableManagement` | `PrincipalTimetableManagement` |
| `PrincipalExamSetup` | `PrincipalExamSetup` |
| `PrincipalExamSubjects` | `PrincipalExamSubjects` |
| `PrincipalExamTimetable` | `PrincipalExamTimetable` |
| `PrincipalResults` | `PrincipalResults` |
| `ParentResults` | `ParentResults` |
| `PrincipalReportCards` | `PrincipalReportCards` |
| `PrincipalReportCardAnalytics` | `PrincipalReportCardAnalytics` |
| `PrincipalStudentPerformanceTrends` | `PrincipalStudentPerformanceTrends` |
| `TeacherResults` | `TeacherResults` |
| `ImportExport` | `ImportExport` |

## 8. What is complete, partial, or intentionally unavailable

### Explicitly partial or placeholder surfaces

The current source contains dashboard/module entries for functionality that is not fully wired in the same way as the core workflows. These include screens with “coming soon” behavior, generic module placeholders, or text such as “Planned finance operations.” They should be treated as visible navigation promises rather than proof of a complete backend workflow.

Examples detected in the source include some admin module cards, dashboard cards for assignments/complaints/settings/audit logs/announcements, and the finance-management placeholder surface. The detailed screen table above identifies files with these markers.

### Data-dependent behavior

- Empty lists are shown when no records exist.
- Loading states are shown while data is being fetched.
- Error states provide retry or user-facing failure feedback where implemented.
- Parent results only show exams/results that the school has published.
- Some actions are protected by confirmation dialogs.

## 9. Common terms for non-technical readers

| Term | Meaning in this application |
|---|---|
| **Academic year** | A school period such as 2025–2026. Classes, subjects, exams, timetables, results, and promotions are tied to an academic year. |
| **Class** | The grade or standard level, such as Class 5 or Class 10. |
| **Section** | A subdivision inside a class, such as Class 5-A or Class 5-B. |
| **Student admission number** | The school-facing identifier used to find a student in many fee and student workflows. |
| **Pending dues** | Money still expected from students or families. |
| **Defaulter** | A student shown by the app as having an unpaid fee balance. |
| **Promotion/demotion** | Moving a student from one class/section or academic year to another. |
| **Publish** | Make an exam result or report card available to intended viewers such as parents. |
| **Bulk import** | Upload many records together instead of entering each record manually. |
| **Platform administrator** | A platform-level account that manages multiple schools. |
| **School administrator** | An office/admin account operating one school. |


## 10. Typical business rules visible in the app

- A person can only use the dashboard for the role assigned to their account.
- School data is associated with a school and, for academic records, an academic year.
- A class section can have a class teacher and a student count.
- Leave approval distinguishes pending, approved, and rejected states.
- A result can be pending until the school publishes it.
- Bulk import must be validated before it can be committed.
- Destructive school, academic-year, section, or record operations use confirmation flows where implemented.
- Fee receipts can be printed or downloaded through platform-specific paths.

## 11. Technical appendix for project stakeholders

The app is built with Expo, React Native, TypeScript, React Navigation, React Query, Zustand, Axios, and React Native Paper. The detailed developer architecture, API endpoint catalogue, service inventory, type relationships, source declarations, and local import graph are preserved in [ARCHITECTURE.md](./ARCHITECTURE.md).

The feature guide intentionally keeps implementation terminology out of the main sections, while the appendix reference allows a developer to trace every described feature back to the current source.

## 12. Snapshot limitations

This document describes the client code that exists in this repository at generation time. It does not claim that:

- every backend endpoint is currently deployed or available;
- every visible menu item has a completed backend implementation;
- permissions not visible in the client are absent on the server;
- data shown in a live environment matches sample or development data;
- a feature works identically on Android, iOS, and web without platform testing.

For a new release, regenerate this guide and review the “partial or placeholder” section before sharing it with non-technical users.
