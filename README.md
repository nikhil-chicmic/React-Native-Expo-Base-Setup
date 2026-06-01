# ⚡ Premium Expo SDK 56 Boilerplate

Welcome to the ultimate, high-performance, and production-grade **React Native Expo SDK 56** boilerplate. Designed for elite developer velocity, strict type safety, zero-overhead quality gates, and native-first AI assistant collaboration.

---

## 🎨 Architectural Highlights

```mermaid
graph TD
    A[Expo SDK 56 + Router] --> B[Zustand 5 State Management]
    B --> C[Universal MMKV Storage Adapter]
    C --> D[Native iOS/Android: C++ MMKV]
    C --> E[Expo Web: localStorage]
    F[Zod Environment Schema] --> G[Validated ENV Boot Safety]
    G --> H[Enterprise API Client - Fetch API]
    H --> M[Token Refresh & Request Queuing Interceptor]
    I[Automated Husky Quality Gates] --> J[Pre-commit: ESLint + Prettier]
    K[Jest Testing Suite] --> L[Unit Tests - Store + API Client]
```

### 🏆 Premium Features
* **⚡ High-Performance Sync Storage**: Swapped slower asynchronous storage mechanisms (like AsyncStorage) for highly optimized C++ backed `react-native-mmkv` version 4 (Nitro Modules).
* **🌐 Universal Persistence**: Unified storage adapter that uses MMKV on native iOS/Android, and falls back gracefully to `localStorage` on Expo Web.
* **🔄 TanStack Query v5 Integration**: Fully pre-configured global `QueryClientProvider` at the root navigation layout (`src/app/_layout.tsx`), ready to power cache-managed asynchronous queries and server state mutations using React hooks.
* **🛡️ Boot-Time Environment Validation**: Parses environment variables using a schema-backed `Zod` validation system in `src/config/env.ts` during initialization, providing warnings for missing configuration keys instead of failing silently later.
* **🔒 Enterprise API Client & Interceptor**: Safe HTTP fetch client equipped with automatic bearer token injection, a concurrent 401 response interceptor, queue-buffered request retries, token rotation, and dynamic session-expiry logouts.
* **📣 Global Notifications (Toast & Snackbar)**: Centralized state-driven UI notification layer supporting timed dismissals (`toast`) or custom responsive button actions (`snackbar`) across `info`, `success`, `warning`, and `important` styles.
* **🛡️ Global Exception Handling**: Class-based `ErrorBoundary` wraps navigation screens, captures stack traces, copies formatted diagnostic logs natively, and supports dynamic reload triggers.
* **🎨 System Bar Theme Synchronization**: Dynamic system-level integration with `expo-status-bar` and `expo-navigation-bar`. Automatically synchronizes status bar colors and Android bottom navigation button tints to adapt to the light/dark preferences.
* **🧪 Full Test Coverage**: Fully pre-configured Jest testing environment with `jest-expo` and robust unit tests verifying api clients, interceptors, queues, and store states.
* **🤖 AI Agent Native**: Preloaded with Cursor Rules and Claude Code configurations that feed version-accurate documentation bundles and Nitro Module constraints to your AI assistant.

---

## 🤖 AI Agent & LLM Collaboration Guide

This repository is optimized for collaboration with modern AI coding assistants (like **Claude Code**, **Cursor**, **Copilot**, and **Codex**).

### 📖 Expo LLM & Skills Integrations
Following official Expo guidelines ([docs.expo.dev/llms](https://docs.expo.dev/llms/) and [docs.expo.dev/skills](https://docs.expo.dev/skills/)):

1. **Low-Token Documentation**: When looking up Expo docs, tell your AI agent to append `.md` or `/index.md` to any documentation page URL. This accesses lightweight markdown page versions, reducing token consumption.
2. **SDK 56 Bundles**: AI agents can reference the complete version-locked documentation indexes:
   - [Site-Wide llms.txt](https://docs.expo.dev/llms.txt)
   - [SDK-Wide llms-sdk.txt](https://docs.expo.dev/llms-sdk.txt)
3. **Official Expo Skills**: Developers should install the official Expo instruction skills:
   - **For Cursor**: Run `npx skills add expo/skills` to add native UI, upgrading, and deployment skills to Cursor.
   - **For Claude Code**: Run `/plugin marketplace add expo/skills` or `/plugin install expo`.
4. **Preloaded Configuration**: Both **`AGENTS.md`** and **`.cursorrules`** are pre-configured to instruct your AI agent on Nitro Modules, MMKV v4 factory patterns, and schema validation.

---

## 📁 Workspace Directory Structure

```bash
├── .husky/             # Automated pre-commit hooks
├── .cursorrules        # Local configurations for Cursor AI
├── AGENTS.md           # Unified rules for AI assistants (Claude Code, Copilot)
├── CLAUDE.md           # Developer rules loader
├── app/                # Expo Router file-based file routes
├── assets/             # Global media resources and static files
├── src/                # Core application sources
├── │   ├── config/         # System configurations & environment schemas
├── │   ├── services/       # Safe API clients, refresh tokens, and queuing systems
├── │   ├── store/          # Zustand global states & sync storage adapters
├── │   ├── components/     # Toast containers, Error Boundaries, custom inputs
├── │   └── constants/      # Design tokens, themes, and harmony colors
├── eas.json            # EAS build profiles (Development, Preview, Production)
├── jest.config.js      # Jest testing framework specifications
├── jest.setup.js       # Third-party mocks (MMKV, React Native)
└── tsconfig.json       # TypeScript strict definitions
```

---

## 🚀 Quick Start & Commands

### 1. Installation
Install project dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root:
```env
EXPO_PUBLIC_API_URL=https://api.yourdomain.com
EXPO_PUBLIC_APP_ENV=development
```

### 3. Run Quality Suite
Validate formatting, syntax, and test suites with zero warnings:
```bash
# Format codebase spacing
npm run format

# Run ESLint validation
npm run lint

# Check strict TypeScript types
npm run typecheck

# Run full Jest test suite
npm test
```

### 4. Boot Local Development Servers
Run the development environment locally:
```bash
# Launch on iOS Simulator
npm run ios

# Launch on Android Emulator
npm run android

# Launch on Web Sandbox
npm run web
```

---

## 📣 Push Notifications Engine & Production Setup

This boilerplate includes a **production-grade push notifications system** (`expo-notifications`) pre-wired directly into the secure global state persistence (`MMKV`) and integrated with our in-app toast notification layer.

### 🛡️ Gated Safe-Mode Execution
Native libraries like `expo-notifications` rely on specialized native platform binaries (`ExpoPushTokenManager`). To prevent startup crashes when running on standard **iOS/Android Simulators**, inside **Expo Go**, or inside a custom development client **before** a fresh compilation, the boilerplate uses a **Dynamic Runtime Gating** strategy:
1. **Dynamic Importing**: The native library is loaded dynamically using a safe `try / catch` require block at boot.
2. **Graceful Failbacks**: If the native module isn't compiled or linked, all hooks, token registration requests, and test-mock scheduling triggers exit gracefully without throwing exceptions or causing runtime crashes. The app continues to run perfectly.

---

### 🚀 Production Push Activation (FCM & APNs)
When you clone this setup to start a new project and are ready to activate push notifications completely on physical devices, follow this simple **4-step activation flow**:

#### Step 1: Link EAS Project Profile
Coordinate push credentials securely via EAS (Expo Application Services):
```bash
# Log in to your Expo account
npx expo login

# Initialize EAS configuration
npx eas project:init
```
*This generates a unique `projectId` in your `app.json` under `expo.extra.eas.projectId` which our app resolves dynamically at runtime.*

#### Step 2: Synchronize Native Codebases
Generate standard native platform configurations with custom notifications permissions pre-wired:
```bash
npx expo prebuild --clean
```

#### Step 3: Recompile the Local Client
Compile your native codebase to bundle `ExpoPushTokenManager` direct bindings into your debug application:
```bash
# Run on Android physical device/emulator
npx expo run:android

# Run on iOS physical device/emulator
npx expo run:ios
```

#### Step 4: Native Services Verification
* **iOS**: Run on a **physical device** (APNs does not support registration on simulators).
* **Android**: Run on a physical device or emulator equipped with active **Google Play Services**.

Once completed, the permissions request flow will launch automatically on boot, request user permissions, and sync your unique Expo Push Token directly inside the secure, persisted `MMKV` Zustand store!

