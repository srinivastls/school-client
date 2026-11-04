import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const documentationPath = path.join(root, "docs", "ARCHITECTURE.md");

const ignoredDirectories = new Set(["node_modules", ".git", "build", "dist", ".expo"]);

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  return entries.flatMap((entry) => {
    if (ignoredDirectories.has(entry.name)) return [];
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(entryPath);
    return /\.(ts|tsx|js|jsx)$/.test(entry.name) ? [entryPath] : [];
  });
}

function relative(filePath) {
  return path.relative(root, filePath).replaceAll(path.sep, "/");
}

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function markdownList(items, emptyMessage = "_None detected._") {
  return items.length ? items.map((item) => `- ${item}`).join("\n") : emptyMessage;
}

function collectFiles(directory) {
  return walk(path.join(root, directory)).sort((left, right) => relative(left).localeCompare(relative(right)));
}

function collectApplicationFiles() {
  const directories = [
    "components",
    "hooks",
    "navigation",
    "screens",
    "services",
    "store",
    "styles",
    "theme",
    "types",
    "utils",
  ];
  const rootFiles = ["App.tsx", "index.js", "storage.ts"];
  return [
    ...rootFiles.map((file) => path.join(root, file)).filter((file) => fs.existsSync(file)),
    ...directories.flatMap(collectFiles),
  ].sort((left, right) => relative(left).localeCompare(relative(right)));
}

function lineNumber(source, index) {
  return source.slice(0, index).split("\n").length;
}

function resolveRelativeImport(filePath, specifier) {
  if (!specifier.startsWith(".")) return null;

  const base = path.resolve(path.dirname(filePath), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
    path.join(base, "index.js"),
  ];
  const resolved = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  return resolved ? relative(resolved) : `${relative(filePath)} -> ${specifier} (unresolved)`;
}

function collectRelations() {
  return collectApplicationFiles().flatMap((filePath) => {
    const source = read(filePath);
    const relations = [];
    const importPattern = /(?:import[\s\S]*?\sfrom\s*|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/g;
    for (const match of source.matchAll(importPattern)) {
      const target = resolveRelativeImport(filePath, match[1]);
      if (target) {
        relations.push({
          source: relative(filePath),
          target,
          line: lineNumber(source, match.index),
        });
      }
    }
    return relations;
  }).filter((relation, index, relations) =>
    relations.findIndex((candidate) =>
      candidate.source === relation.source &&
      candidate.target === relation.target
    ) === index
  );
}

function collectDeclarations(filePath) {
  const source = read(filePath);
  const declarations = [];
  const declarationPattern = /^\s*(?:export\s+)?(?:default\s+)?(?:const|function|class|type|interface|enum)\s+([A-Za-z0-9_]+)/gm;
  for (const match of source.matchAll(declarationPattern)) {
    declarations.push(`${match[1]} (line ${lineNumber(source, match.index)})`);
  }
  return declarations;
}

function collectConfigurationFiles() {
  return [
    "package.json",
    "tsconfig.json",
    "babel.config.js",
    "metro.config.js",
    "app.json",
    "eas.json",
    "vercel.json",
    ".eslintrc.json",
    "index.js",
    "android/build.gradle",
    "android/settings.gradle",
    "android/app/build.gradle",
    "ios/Podfile",
    "ios/Podfile.lock",
  ].filter((file) => fs.existsSync(path.join(root, file)));
}

function collectAssets() {
  const assetsDirectory = path.join(root, "assets");
  if (!fs.existsSync(assetsDirectory)) return [];
  return fs.readdirSync(assetsDirectory)
    .filter((file) => fs.statSync(path.join(assetsDirectory, file)).isFile())
    .sort()
    .map((file) => {
      const extension = path.extname(file).toLowerCase() || "file";
      const purpose = {
        ".json": "animation or error-state data",
        ".png": "application icon, splash, favicon, or image asset",
        ".jpg": "image asset",
      }[extension] ?? "bundled asset";
      return `\`assets/${file}\` — ${purpose}`;
    });
}

function collectScreens() {
  const files = collectFiles("screens");
  return files.map((filePath) => {
    const source = read(filePath);
    const exportedSymbols = [...source.matchAll(/export\s+(?:default\s+)?(?:const|function|class)\s+([A-Za-z0-9_]+)/g)]
      .map((match) => match[1]);
    const services = [...source.matchAll(/from\s+["']([^"']*services[^"']*)["']/g)]
      .map((match) => match[1].replace(/^.*services[\\/]/, "services/").replace(/^\.\.?\//, ""))
      .filter((value, index, values) => values.indexOf(value) === index);
    const routes = [...source.matchAll(/RootStackScreenNames\.([A-Za-z0-9_]+)/g)]
      .map((match) => match[1])
      .filter((value, index, values) => values.indexOf(value) === index);
    const queryPatterns = [
      source.includes("useQuery") ? "reads server data (useQuery)" : null,
      source.includes("useMutation") ? "writes server data (useMutation)" : null,
      source.includes("useUserStore") ? "uses authenticated user store" : null,
      source.includes("useConfirm") ? "uses confirmation/alert bridge" : null,
    ].filter(Boolean);
    return {
      file: relative(filePath),
      symbols: exportedSymbols,
      role: relative(filePath).split("/")[1] ?? "shared",
      services,
      routes,
      queryPatterns,
    };
  });
}

function collectServices() {
  return collectFiles("services").map((filePath) => {
    const source = read(filePath);
    const exports = [
      ...source.matchAll(/export\s+(?:const|function|class)\s+([A-Za-z0-9_]+)/g),
      ...source.matchAll(/export\s+default\s+\{([\s\S]*?)\}/g),
    ].map((match) => match[1].replace(/\s+/g, " ").trim());
    const endpoints = [...source.matchAll(/api\.(get|post|put|patch|delete)\(\s*([`'"])([\s\S]*?)\2/g)]
      .map((match) => `${match[1].toUpperCase()} \`${match[3].replace(/\s+/g, " ")}\``);
    return { file: relative(filePath), exports, endpoints };
  });
}

function collectRouteNames() {
  const source = read(path.join(root, "types", "screenTypes.ts"));
  return [...source.matchAll(/^\s{2}([A-Za-z0-9_]+)\s*=\s*"([^"]+)"/gm)]
    .map((match) => `${match[1]} = \`${match[2]}\``);
}

function collectRegisteredRoutes() {
  return ["App.tsx", "navigation/screens.ts"].flatMap((file) => {
    const source = read(path.join(root, file));
    return [...source.matchAll(/RootStackScreenNames\.([A-Za-z0-9_]+)/g)].map((match) => `${match[1]} (${file})`);
  }).filter((value, index, values) => values.indexOf(value) === index).sort();
}

function collectExports(directory) {
  return collectFiles(directory).map((filePath) => {
    const source = read(filePath);
    const symbols = [
      ...source.matchAll(/export\s+(?:default\s+)?(?:const|function|class|type|interface)\s+([A-Za-z0-9_]+)/g),
    ].map((match) => match[1]);
    return symbols.length ? `\`${relative(filePath)}\`: ${symbols.join(", ")}` : null;
  }).filter(Boolean);
}

function collectDependencies() {
  const packageJson = JSON.parse(read(path.join(root, "package.json")));
  return Object.entries({ ...packageJson.dependencies, ...packageJson.devDependencies })
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, version]) => `\`${name}\` ${version}`);
}

function buildDocument() {
  const screens = collectScreens();
  const services = collectServices();
  const applicationFiles = collectApplicationFiles();
  const relations = collectRelations();
  const endpoints = services.flatMap(({ file, endpoints }) => endpoints.map((endpoint) => `${endpoint} — \`${file}\``));
  const routeNames = collectRouteNames();
  const registeredRoutes = collectRegisteredRoutes();
  const generatedAt = "automatically generated from the current source tree";

  const screenRows = screens.map(({ file, role, symbols }) => `| \`${file}\` | ${role} | ${symbols.length ? symbols.join(", ") : "—"} |`).join("\n");
  const screenRelations = screens.map(({ file, services, routes, queryPatterns }) =>
    `| \`${file}\` | ${services.length ? services.map((service) => `\`${service}\``).join(", ") : "—"} | ${routes.length ? routes.map((route) => `\`${route}\``).join(", ") : "—"} | ${queryPatterns.join("; ") || "local UI/state only"} |`
  ).join("\n");
  const serviceRows = services.map(({ file, exports, endpoints: serviceEndpoints }) =>
    `| \`${file}\` | ${exports.length ? exports.join(", ") : "—"} | ${serviceEndpoints.length || "—"} |`).join("\n");

  return `# ShikshaVega Architecture and Feature Documentation

> **Generated documentation.** This file is generated from the current source tree. Run \`npm run docs:generate\` after adding or removing screens, services, components, hooks, routes, or dependencies.
>
> Status: ${generatedAt}

## 1. Product scope

ShikshaVega is a React Native + Expo school-management client. It provides role-based workflows for platform administrators, school administrators, principals, teachers, and parents. The client communicates with the school backend through the shared Axios client in \`services/client.ts\`, persists authentication through Zustand/AsyncStorage, and uses React Navigation for screen transitions.

## 2. Runtime architecture

| Layer | Responsibility | Main locations |
|---|---|---|
| Application shell | Bootstrapping, hydration, navigation container, React Query and Paper providers, session-expiry handling | \`App.tsx\` |
| Navigation | Route names, common modules, role-aware navigation bar, registered stack routes | \`types/screenTypes.ts\`, \`navigation/\`, \`components/ModuleNavigationBar.tsx\` |
| Screens | Role-specific user journeys and UI state | \`screens/\` |
| Services | API calls and response shaping; screens should call services rather than Axios directly | \`services/\` |
| State | Authenticated user/session state and persistence | \`store/useUserStore.ts\`, \`storage.ts\` |
| Shared UI | Layout, cards, forms, confirmations, icons, navigation primitives | \`components/\`, \`styles/\`, \`theme/\` |
| Types | Route params and API/domain types | \`types/\` |
| Utilities | Formatting, validation, date, number, and student/user helpers | \`utils/\` |

### Request and authentication flow

1. The application hydrates the user store from AsyncStorage.
2. Screens call a domain service from \`services/\`.
3. The service uses the shared \`api\` Axios instance.
4. The request interceptor reads the access token and sends it as \`x-access-token\`.
5. A \`401 TOKEN_EXPIRED\` response performs one shared refresh request and retries the original request once.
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

Route names declared in \`types/screenTypes.ts\`:

${markdownList(routeNames)}

Routes referenced by the application or legacy navigation registry:

${markdownList(registeredRoutes)}

The application currently has more than one route surface. When adding a screen, update the enum/type in \`types/screenTypes.ts\`, register it in \`App.tsx\` when it is a stack route, and update role/module metadata where it should appear in shared navigation. \`navigation/screens.ts\` is also maintained for the legacy/root screen registry.

### Navigation implementation details

- \`App.tsx\` owns the live native stack, starts at \`SplashScreen\`, and updates the active route used by \`ModuleNavigationBar\` on navigation state changes.
- \`types/screenTypes.ts\` is the canonical route-name and route-parameter contract. A route can exist in the enum without being reachable if it is not registered in the live stack.
- \`navigation/modules.ts\` groups common principal/admin destinations into Students, Classes, Finance, Academics, and People modules.
- \`navigation/screens.ts\` is a legacy/root registry and must be kept synchronized for routes that use it.
- Route aliases such as \`Students\` → \`PrincipalStudents\` allow shared module metadata to target role-specific screens without duplicating module definitions.
- Parameter-bearing routes form the data hand-off between screens. The most important identifiers are \`academicYearId\`, \`schoolId\`, \`classId\`, \`sectionId\`, \`studentId\`, \`admissionNo\`, \`teacher\`, \`parent\`, and \`child\`.

## 5. Screen inventory

| Source file | Area | Exported symbols |
|---|---|---|
${screenRows}

## 6. Service inventory and API relationships

Services are the boundary between screens and the backend. Keep endpoint construction, request parameters, response types, and error normalization in this layer. Avoid adding direct Axios calls inside screens.

| Service file | Exports | Detected API calls |
|---|---|---:|
${serviceRows}

### Detected endpoint catalogue

${markdownList(endpoints)}

The endpoint list is regex-derived and is intended as an inventory, not a replacement for backend API contracts. Dynamic template paths are shown as source templates.

### Service ownership by feature

- **Authentication and profiles:** \`authServices.ts\`, \`client.ts\`, \`sessionBridge.ts\`; consumed by login, home routing, profile, and role administration screens.
- **School structure:** \`academicYearServices.ts\`, \`classServices.ts\`, \`sectionServices.ts\`; consumed by academic-year, class, section, student, teacher-assignment, and timetable screens.
- **Students and families:** \`studentServices.ts\`, \`parentServices.ts\`, \`parentResultsServices.ts\`; consumed by registration, student management, details/edit, promotion, parent dashboard, and parent results.
- **Finance and reporting:** \`txnServices.ts\`, \`financeServices.ts\`, \`reportServices.ts\`, \`couponServices.ts\`; consumed by fee collection, invoices, transactions, dues, defaulters, fee history, and coupon screens.
- **Attendance and leave:** \`attendanceServices.ts\`, \`teacherServices.ts\`, \`adminAttendanceLeaveServices.ts\`; consumed by principal, teacher, and admin attendance/leave screens.
- **Principal academics:** \`principalSubjectServices.ts\`, \`principalExamServices.ts\`, \`principalExamSubjectServices.ts\`, \`principalExamTimetableServices.ts\`, \`principalResultsServices.ts\`, \`principalReportCardServices.ts\`, \`principalReportCardAnalyticsServices.ts\`, \`principalStudentPerformanceTrendServices.ts\`; consumed by the principal academic, exam, results, reporting, and analytics screens.
- **Teacher academics:** \`teacherReportCardServices.ts\`, \`teacherStudentPerformanceTrendServices.ts\`, \`teacherSubjectMappingServices.ts\`, and teacher methods in \`teacherServices.ts\`; consumed by teacher marks, mappings, report cards, timetable, results, and trends.
- **Administration and platform:** \`adminServices.ts\`, \`platformAdminServices.ts\`, \`bulkImportServices.ts\`, \`bulkImportExportServices.ts\`; consumed by admin dashboards, school administration, platform school management, and bulk workflows.
- **Local presentation/export:** \`performanceTrendExports.ts\`, \`confirmBridge.ts\`; these do not own backend data and support export/confirmation behavior for multiple screens.

## 7. Screen-to-service and internal relationships

The following table is generated from imports and source usage. It is the most useful starting point for tracing a feature from a screen to its API boundary. Route names listed in the third column are routes referenced by that screen, including destination routes.

| Screen | Imported service modules | Referenced routes | Detected state/data behavior |
|---|---|---|---|
${screenRelations}

### End-to-end role workflows

#### Authentication and session recovery

1. \`SplashScreen\` waits for Zustand hydration.
2. \`LoginScreen\` submits credentials through \`userServices.signin\`.
3. The response populates \`useUserStore\` with identity, role, access token, refresh token, and school context.
4. \`HomeScreen\` routes the user to the dashboard for the role: platform administrator, principal, school administrator, teacher, or parent.
5. \`services/client.ts\` attaches \`x-access-token\` to requests.
6. On \`401 TOKEN_EXPIRED\`, one shared refresh request runs through \`/auth/refresh\`; the original request is retried once.
7. If refresh fails, \`sessionBridge\` resets the store and navigation returns to Login.

#### Platform administrator workflow

\`PlatformAdminDashboard\` → \`PlatformSchoolsScreen\` → \`PlatformAdminSchoolDetails\` → school status/lifecycle, school export, academic-year operations, principal management, archive/restore/delete. \`CreateSchoolScreen\` creates a school, then \`CreatePrincipalScreen\` provisions its principal. \`AdminProfileScreen\` manages the platform administrator profile.

#### Principal workflow

\`PrincipalDashboard\` is the hub for people, classes, finance, academics, and administration. Student actions flow through \`PrincipalStudentsScreen\` → \`StudentDetails\` → edit, fee collection, invoice, or fee history. Class actions flow through class management → class details → section management → class students/class teachers. Academic setup flows through academic year → subjects → exams → exam subjects → timetable and teacher-subject mapping → results/report cards/analytics/performance trends. Finance flows through fee collection, transactions, pending dues, and defaulter reports.

#### School administrator workflow

\`AdminDashboard\` → \`AdminFeatureMenuScreen\` → student management/registration/details/edit, staff management, teacher attendance, leave approvals, finance, communication, reports, school settings, and bulk import. Admin workflows reuse shared student, class, attendance, leave, report, and transaction services.

#### Teacher workflow

\`TeacherDashboard\` → assigned classes → section details → section students, attendance, and student attendance history. Separate branches cover marks entry, teacher attendance, leave, timetable, report cards/results, and student performance trends. Teacher routes receive section/class/student identifiers so the next screen can load the correct scoped data.

#### Parent workflow

\`ParentDashboard\` → child selection/details → child-specific results. \`ParentResultsScreen\` first loads children, then loads results for the selected child through \`parentResultsServices\`.

### Cross-feature relationships

- **Academic year** scopes classes, sections, promotions, subjects, exams, timetables, teacher mappings, results, report cards, analytics, and performance trends.
- **Class → section → student** is the core hierarchy used by registration, teacher assignment, attendance, exams, marks, reports, and finance.
- **User role → dashboard → module navigation** controls which screens are discoverable.
- **Student identity** (\`admissionNo\` or \`studentId\`) links student details, edits, attendance history, fees, invoices, transactions, promotions, and parent results.
- **Exam → subject → marks → publication** links exam setup, exam subjects, marks entry, result publication, report cards, analytics, and trend exports.
- **Bulk import/export** shares module metadata, validation sessions, commit operations, filtering, and file export across administration workflows.

### Route parameter contracts

| Parameter | Used to connect |
|---|---|
| \`academicYearId\` | academic setup, exams, timetables, results, report cards, analytics, and trends |
| \`sectionId\`, \`classId\` | class details, section students, teacher assignment, attendance, and timetable |
| \`studentId\`, \`admissionNo\` | student details/edit, attendance history, fees, invoices, and parent results |
| \`schoolId\` | platform school details, principal creation, school exports, and lifecycle actions |
| \`teacher\`, \`adminId\`, \`parent\`, \`child\` | principal/platform detail screens and parent child workflows |

## 8. Shared components, hooks, state, and styling

### Components

${markdownList(collectExports("components"))}

### Hooks

${markdownList(collectExports("hooks"))}

### Stores

${markdownList(collectExports("store"))}

### Styles and theme

${markdownList([...collectExports("styles"), ...collectExports("theme")])}

## 9. Domain type relationships

The type layer defines the contract used by navigation and feature services:

- \`RootStackScreenNames\` is the canonical route-name enum and is consumed by navigation, screens, and role-aware links.
- \`RootStackParamList\` defines route parameters and should be updated whenever a screen receives navigation parameters.
- Entity and API types under \`types/\` model students, classes, users, transactions, coupons, reports, and authentication responses.
- Service response types should remain close to the service/domain that owns them, then be re-exported through \`types/index.ts\` when shared.
- Screens should use typed navigation props where available and avoid broad \`any\` casts for route params.

## 10. Adding a feature or screen

1. Add or update the domain type in \`types/\`.
2. Add the API methods and response shaping to the relevant service in \`services/\`.
3. Add a screen under the appropriate role directory.
4. Add its route name and params to \`types/screenTypes.ts\`.
5. Register the route in \`App.tsx\` and, if applicable, \`navigation/screens.ts\`.
6. Add the screen to \`navigation/modules.ts\` or role navigation metadata if users should discover it from a module.
7. Reuse shared theme, confirmation, query, and error-handling patterns.
8. Run \`npm run docs:generate\`, \`npm run lint\`, and \`npx tsc --noEmit\`.

## 11. Documentation automation

- \`npm run docs:generate\` scans the source tree and rewrites this file.
- \`npm run docs:check\` generates a temporary copy and exits non-zero if committed documentation is stale.
- \`prestart\`, \`preweb\`, \`preandroid\`, and \`preios\` regenerate documentation before the corresponding Expo workflow.
- The generator intentionally does not invent feature descriptions. Add durable business rules and user-facing behavior to this document's maintained sections; structural inventories are refreshed automatically.

## 12. Dependencies

${markdownList(collectDependencies())}

## 13. Validation and maintenance

Recommended checks before merging:

\`\`\`powershell
npm run docs:check
npm run lint
npx tsc --noEmit
\`\`\`

Generated source inventories can contain legacy routes or services that are not currently reachable. Treat reachability as a review signal and confirm behavior before deleting code.

## 14. Complete source inventory

This section is intentionally exhaustive. It lists every application source file scanned by the generator, its detected declarations, and its direct local-module relations. Imports from third-party packages are represented in the dependency section.

### Application files and declarations

| File | Declarations |
|---|---|
${applicationFiles.map((filePath) => {
  const declarations = collectDeclarations(filePath);
  return `| \`${relative(filePath)}\` | ${declarations.length ? declarations.join(", ") : "—"} |`;
}).join("\n")}

### Local module relations

Each row means the source file imports or requires the target file. This is a structural dependency map, not a claim that every imported symbol is executed on every path.

| Source | Target | First reference |
|---|---|---|
${relations.map(({ source, target, line }) => `| \`${source}\` | \`${target}\` | line ${line} |`).join("\n")}

## 15. Configuration, platforms, and assets

### Configuration and platform files

| File | Responsibility |
|---|---|
| \`package.json\` | Expo/React Native scripts, runtime dependencies, development dependencies, and documentation hooks |
| \`package-lock.json\` | npm dependency resolution lockfile |
| \`tsconfig.json\` | TypeScript compiler configuration |
| \`babel.config.js\` | Babel transform configuration used by Expo |
| \`metro.config.js\` | Metro bundler configuration |
| \`app.json\` | Expo application identity, icons, splash, platform metadata, and plugins |
| \`eas.json\` | EAS build and submission profiles |
| \`vercel.json\` | Web deployment configuration |
| \`.eslintrc.json\` | ESLint rules and TypeScript/React lint integration |
| \`index.js\` | React Native/Expo entry-point registration |
| \`android/\` | Android Gradle project and native application configuration |
| \`ios/\` | iOS CocoaPods/Xcode project configuration |

Detected configuration files: ${collectConfigurationFiles().map((file) => `\`${file}\``).join(", ")}.

### Assets

${markdownList(collectAssets())}

### Platform-specific behavior

- \`screens/ThermalPrinter.native.ts\` is the native thermal-printer adapter.
- \`screens/ThermalPrinter.web.ts\` is the web adapter selected by platform resolution.
- \`screens/ThermalPrinter.tsx\` provides the shared printer-facing surface.
- Expo resolves platform files by suffix, so changes to printing must be evaluated on native and web separately.
- Android and iOS folders contain generated/native build state; application behavior should normally be changed in TypeScript/Expo configuration first.

## 16. Operational notes and known structural boundaries

- The API base URL is configured in \`services/client.ts\`; changing environments currently requires changing the configured URL or introducing an environment configuration layer.
- Authentication persistence is keyed as \`userStore\` in AsyncStorage and is consumed by both Zustand hydration and the Axios interceptor.
- The access token is sent in the nonstandard \`x-access-token\` header; backend and client must remain aligned.
- Only responses with HTTP 401 and error code \`TOKEN_EXPIRED\` enter the refresh flow. Other 401/403 responses are rejected normally.
- Concurrent token refreshes share one promise, preventing a refresh storm. A failed refresh invokes the registered session-expiration handler once.
- React Query is the server-state cache; Zustand is the persisted identity/session store. They have different lifecycles and should not be substituted for one another.
- Some route names and legacy registries are broader than the currently imported live screens. Use the complete inventory and route-registration lists to distinguish declared, registered, and reachable features.
- Generated documentation describes detectable structure. Business rules, backend authorization, validation semantics, and server-side side effects must be confirmed in the corresponding service implementation and API contract.
`;
}

function generate(outputPath = documentationPath) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, buildDocument(), "utf8");
}

if (process.argv.includes("--check")) {
  const temporaryPath = path.join(root, "docs", ".ARCHITECTURE.generated.md");
  generate(temporaryPath);
  const expected = read(documentationPath);
  const actual = read(temporaryPath);
  fs.rmSync(temporaryPath);
  if (expected !== actual) {
    console.error("Documentation is stale. Run npm run docs:generate.");
    process.exitCode = 1;
  }
} else {
  generate();
}
