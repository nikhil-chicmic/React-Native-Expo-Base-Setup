# 🤖 AI Agent & LLM Collaboration Guidelines

> **IMPORTANT**: This project is built on **Expo SDK 56**, **React 19**, **TypeScript**, **Zustand 5**, and **react-native-mmkv 4 (Nitro Modules)**. All AI agents working in this repository must follow these rules without exception.

---

## 📖 Version-Accurate Documentation Standards

To prevent hallucinated APIs, deprecated patterns, or syntax incompatibilities:
1. **Low-Token Markdown Reading**: When looking up Expo docs, append `.md` or `/index.md` to any documentation URL (e.g. `https://docs.expo.dev/develop/unit-testing.md`). This fetches lightweight, raw markdown files instead of full HTML pages, saving thousands of context tokens.
2. **SDK 56 Bundles**: Always consult the official Expo SDK 56 LLM index:
   - Site-wide reference: [docs.expo.dev/llms.txt](https://docs.expo.dev/llms.txt)
   - SDK-specific index: [docs.expo.dev/llms-sdk.txt](https://docs.expo.dev/llms-sdk.txt)
3. **Official Expo AI Skills**: Developers are strongly encouraged to install the official Expo instruction skills to their AI workspace:
   - For **Cursor**: Run `npx skills add expo/skills` and ensure "third-party Plugins" is enabled in settings.
   - For **Claude Code**: Run `/plugin marketplace add expo/skills` or `/plugin install expo`.

---

## 🛠️ Key Architectural Constraints

### 1. Synchronous Storage & State (`useAppStore.ts`)
- **Library**: `react-native-mmkv` version 4 (Nitro Modules framework).
- **Instantiation**: Do NOT use `new MMKV()`. Instantiation must be done via the factory function:
  ```typescript
  import { createMMKV } from 'react-native-mmkv';
  const storage = createMMKV({ id: 'app-storage' });
  ```
- **Deletion**: The `.delete(key)` method has been replaced with **`.remove(key)`**. Always call `storage.remove(key)`.
- **Zustand Persistence**: Implement Zustand state persistence using the custom Universal Adapter that maps MMKV on native platforms (iOS/Android) and falls back to `localStorage` on Expo Web.
- **Volatile State Selection**: Use Zustand's `partialize` selector to prevent transient/volatile runtime flags (such as network status or loading indicators) from being persisted to disk.

### 2. Environment Verification (`src/config/env.ts`)
- **Safety Schema**: All environment variables must pass validation through the Zod schema before starting.
- **Overload Standard**: Custom error messages must use the `{ message: "..." }` signature in Zod schemas (e.g. `z.string({ message: "URL is required" })`). Do not use `required_error`.
- **API BASE URL**: The `api.ts` networking client must import the validated `ENV` configuration constant for its endpoint instead of raw `process.env`.

### 3. Testing Suite & Type Safety
- **Path Resolution**: The project uses strict absolute mapping (`@/*` -> `./src/*`). Jest config is fully mapped.
- **Typings**: Ensure that global types for Jest (`describe`, `it`, `expect`, `global`) are resolved via the `"types": ["jest", "node"]` inclusion in `tsconfig.json`.
- **Mocking**: Keep `jest.setup.js` in sync when mocking third-party native libraries (like `react-native-mmkv`).

---

## 🚀 Quality Verification Pipeline
Before declaring any task as "complete", the agent must run the quality verification suite and confirm all exit codes are `0`:
```bash
# 1. Verification of Type safety
npm run typecheck

# 2. Verification of Code styling and formatting
npm run lint && npm run format

# 3. Verification of Unit testing
npm test
```
