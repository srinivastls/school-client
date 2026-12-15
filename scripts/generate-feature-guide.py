"""Create a non-technical, one-time feature guide from the current source tree."""

from __future__ import annotations

import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "ARCHITECTURE.md"
OUTPUT = ROOT / "docs" / "SHIKSHAVEGA-FEATURE-GUIDE.md"
PDF_OUTPUT = ROOT / "docs" / "SHIKSHAVEGA-FEATURE-GUIDE.pdf"


ROLE_INTRO = {
    "Platform administrator": (
        "Manages the ShikshaVega platform itself. This person creates schools, "
        "sets up principals, monitors school status, and manages school-level lifecycle operations."
    ),
    "School administrator": (
        "Runs day-to-day school office operations: student records, staff, attendance, "
        "leave approvals, fees, classes, parents, reports, and bulk data work."
    ),
    "Principal": (
        "Runs the academic and administrative life of one school. The principal oversees "
        "people, classes, academic years, subjects, exams, results, finance, and school administration."
    ),
    "Teacher": (
        "Works with assigned classes and students. Teachers can view classes, manage attendance, "
        "enter marks, review results, view timetables, request leave, and maintain their profile."
    ),
    "Parent": (
        "Views linked children and the information the school has published for them, especially "
        "child details and published academic results."
    ),
}

ROLE_FEATURES = {
    "Platform administrator": [
        ("Platform dashboard", "See school and user totals, school statuses, and platform-level activity."),
        ("School directory", "Search, filter, sort, and open registered schools."),
        ("School onboarding", "Create a school and then create its principal account."),
        ("School details", "Review school information, principals, counts, subscription dates, and data operations."),
        ("School lifecycle", "Suspend, reactivate, archive, restore, or permanently delete a school where the available action permits it."),
        ("Academic-year operations", "Preview and remove academic-year data from a school when supported by the current service."),
        ("Exports", "Start full-school or academic-year exports and check export status."),
        ("Platform profile", "View and update the platform administrator profile."),
    ],
    "School administrator": [
        ("Dashboard", "See operational summary cards, attendance information, and shortcuts into school modules."),
        ("Student administration", "Register students, search students, open details, edit records, and manage class/section placement."),
        ("Finance", "Open fee collection, finance management, pending dues, defaulters, transactions, and invoices."),
        ("Staff administration", "Create teachers, review staff, manage teacher status, and open teacher details."),
        ("Attendance", "Review teacher attendance and use attendance/calendar workspaces."),
        ("Leave approvals", "Filter pending, approved, and rejected requests; approve or reject pending requests with remarks."),
        ("Classes and sections", "Review classes, sections, class students, class teachers, and class configuration."),
        ("Academic years", "View and manage academic-year information exposed by the app."),
        ("Parents", "Review parent and family contact information."),
        ("Bulk import", "Upload onboarding data, validate it, inspect errors, and commit valid data."),
        ("Reports and communication", "Open the reporting and communication workspaces exposed by the current build."),
    ],
    "Principal": [
        ("People and users", "Manage students, teachers, parents, school admins, and teacher accounts."),
        ("Classes and sections", "View classes, sections, students, class teachers, and class configuration."),
        ("Academic years", "Create, review, and manage the academic periods used by school records."),
        ("Subjects", "Manage subjects and connect subjects to the academic structure."),
        ("Teacher-subject mapping", "Assign teaching responsibilities to teachers and subjects."),
        ("Timetables", "Configure the school timetable and exam timetable."),
        ("Exams", "Create and manage exams, exam subjects, and exam scheduling."),
        ("Marks and results", "Review results, publish results, and connect marks to exams and subjects."),
        ("Report cards", "Preview, publish, and analyze report cards."),
        ("Performance trends", "Review student performance trend information and export supported reports."),
        ("Attendance and leave", "Review teacher attendance and approve or manage leave requests."),
        ("Student promotion", "Move students between classes/sections and academic years in bulk."),
        ("Finance", "Collect fees, review pending dues, inspect defaulters, and open invoices."),
        ("Bulk data", "Import or export school data using the available bulk-data workflows."),
        ("Administration", "Open school settings, announcements, complaints, audit logs, and profile areas where available."),
    ],
    "Teacher": [
        ("My classes", "View assigned classes and sections."),
        ("My students", "View students belonging to assigned teaching areas."),
        ("Attendance", "Take and view attendance for assigned sections and inspect student attendance history."),
        ("Assignments", "Open the assignment area exposed from the teacher dashboard."),
        ("Exams and marks", "Enter or manage marks for students."),
        ("Results", "View students' academic results."),
        ("Reports", "Open teacher report and report-card workspaces."),
        ("Timetable", "View the teacher timetable."),
        ("My attendance", "View the teacher's own attendance."),
        ("Leave", "View and manage the teacher's leave requests."),
        ("Profile", "View and update teacher profile information."),
        ("Performance trends", "Review student performance trends where the route is available."),
    ],
    "Parent": [
        ("Parent dashboard", "See the parent account and all linked children."),
        ("Child details", "Open a child record with class, section, admission, status, and relationship details."),
        ("Published results", "Choose a child and published exam, then view totals, percentages, and subject-wise marks."),
        ("Account/profile access", "Use the profile and account navigation exposed by the current build."),
    ],
}

GLOSSARY = [
    ("Academic year", "A school period such as 2025–2026. Classes, subjects, exams, timetables, results, and promotions are tied to an academic year."),
    ("Class", "The grade or standard level, such as Class 5 or Class 10."),
    ("Section", "A subdivision inside a class, such as Class 5-A or Class 5-B."),
    ("Student admission number", "The school-facing identifier used to find a student in many fee and student workflows."),
    ("Pending dues", "Money still expected from students or families."),
    ("Defaulter", "A student shown by the app as having an unpaid fee balance."),
    ("Promotion/demotion", "Moving a student from one class/section or academic year to another."),
    ("Publish", "Make an exam result or report card available to intended viewers such as parents."),
    ("Bulk import", "Upload many records together instead of entering each record manually."),
    ("Platform administrator", "A platform-level account that manages multiple schools."),
    ("School administrator", "An office/admin account operating one school."),
]


def files(directory: str) -> list[Path]:
    return sorted((ROOT / directory).rglob("*.tsx"))


def display_name(path: Path) -> str:
    name = path.stem
    for suffix in ("Screen", "Dashboard"):
        if name.endswith(suffix):
            name = name[: -len(suffix)]
    name = re.sub(r"(?<!^)([A-Z])", r" \1", name)
    return name.replace("Admin ", "Admin ").strip()


def screen_status(source: str) -> str:
    if "comingSoon" in source or "AdminModulePlaceholder" in source:
        return "Partially implemented or placeholder entry"
    if "Planned finance operations" in source:
        return "Menu/workspace present; operations are planned in the current UI"
    if "TODO" in source or "FIXME" in source:
        return "Contains development marker"
    return "Implemented screen or workflow surface"


def visible_labels(source: str) -> list[str]:
    values = []
    for pattern in (r'<Text[^>]*>\s*([A-Za-z][^<{]{2,80})\s*</Text>', r'title:\s*["`]([^"`]{2,80})["`]'):
        values.extend(match.group(1).strip() for match in re.finditer(pattern, source))
    result = []
    for value in values:
        value = re.sub(r"\s+", " ", value)
        if value not in result and not value.startswith("styles."):
            result.append(value)
    return result[:8]


def detected_actions(source: str) -> list[str]:
    mappings = [
        (r"\buseQuery\b|\bapi\.get\b", "loads information"),
        (r"\buseMutation\b|\bapi\.(post|put|patch|delete)\b", "saves or changes information"),
        (r"\bSearchbar\b|\bsearch\b", "searches or filters records"),
        (r"\bRefreshControl\b|\brefetch\b", "refreshes information"),
        (r"\bprint\b|Print\.print|ThermalPrinter", "prints or downloads a receipt/report"),
        (r"\bapprove\b|\bAPPROVED\b", "approves requests"),
        (r"\breject\b|\bREJECTED\b", "rejects requests"),
        (r"\bpublish\b|\bPublish\b", "publishes results or report cards"),
        (r"exportData|handleExport|onExport|download.*(csv|xlsx|excel)|export.*(data|report)", "exports data"),
        (r"DocumentPicker|handleImport|onImport|bulk.*import|import.*(data|file)", "imports data"),
        (r"\bdelete\b|\bDelete\b", "deletes records after confirmation"),
        (r"\bpromot\b|\bdemot\b", "moves students between academic placements"),
    ]
    return [label for pattern, label in mappings if re.search(pattern, source, re.I)]


def screen_catalog() -> str:
    rows = []
    for path in files("screens"):
        source = path.read_text(encoding="utf-8")
        role = path.parent.name if path.parent.name in {"admin", "platform", "principal", "teacher", "parent"} else "shared"
        role_label = {
            "admin": "School administrator",
            "platform": "Platform administrator",
            "principal": "Principal",
            "teacher": "Teacher",
            "parent": "Parent",
            "shared": "Shared",
        }[role]
        labels = visible_labels(source)
        actions = detected_actions(source)
        description = f"Workspace for {display_name(path).lower()}."
        if labels:
            description += " Visible areas include " + ", ".join(labels[:4]) + "."
        if actions:
            description += " The code provides controls that " + ", ".join(actions) + "."
        service_imports = sorted(set(re.findall(r'from ["\']([^"\']*services[^"\']*)["\']', source)))
        relation = ", ".join(service_imports) if service_imports else "Local screen state and navigation"
        rows.append(
            f"| `{path.relative_to(ROOT).as_posix()}` | {role_label} | {description} | "
            f"{screen_status(source)} | `{relation}` |"
        )
    return "\n".join(rows)


def route_summary() -> str:
    source = (ROOT / "types" / "screenTypes.ts").read_text(encoding="utf-8")
    names = re.findall(r"^\s*([A-Za-z0-9_]+)\s*=\s*\"([^\"]+)\"", source, re.M)
    return "\n".join(f"| `{name}` | `{value}` |" for name, value in names)


def build() -> str:
    screen_count = len(files("screens"))
    service_count = len(list((ROOT / "services").glob("*.ts")))
    return f"""# ShikshaVega Feature Guide

## A plain-language guide to the current application

**Purpose of this document:** explain what the present ShikshaVega app can do, in terms that a school owner, principal, office administrator, teacher, parent, or project stakeholder can understand without reading code.

**This is a one-time snapshot of the current codebase.** It describes what is present in the source today. A menu item may be visible while its deeper workflow is still a placeholder or marked as coming soon; those cases are called out explicitly.

### At a glance

ShikshaVega is a school-management application with:

- five user roles;
- {screen_count} screen files;
- {service_count} service modules for server communication;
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

{"".join(f"#### {role}\n\n{description}\n\n" for role, description in ROLE_INTRO.items())}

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

{"".join(f"### {role}\n\n{ROLE_INTRO[role]}\n\n" + "\n".join(f"- **{title}:** {description}" for title, description in ROLE_FEATURES[role]) + "\n\n" for role in ROLE_FEATURES)}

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
{screen_catalog()}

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
{route_summary()}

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
{"".join(f"| **{term}** | {meaning} |\n" for term, meaning in GLOSSARY)}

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
"""


def main() -> None:
    OUTPUT.write_text(build(), encoding="utf-8")
    subprocess.run(
        [
            "python",
            str(ROOT / "scripts" / "generate-docs-pdf.py"),
            "--source",
            str(OUTPUT),
            "--output",
            str(PDF_OUTPUT),
        ],
        check=True,
    )
    print(f"Generated {OUTPUT}")
    print(f"Generated {PDF_OUTPUT}")


if __name__ == "__main__":
    main()
