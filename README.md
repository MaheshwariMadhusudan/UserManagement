# User Management (React Native)

## Project Overview
User Management is a React Native app for viewing, filtering, and managing users. It supports offline-first reads with local SQLite storage and background sync from a GraphQL API.

## Architecture
Data flow: GraphQL → Local SQLite → UI.

- GraphQL: `listZellerCustomers` fetches remote users.
- Repository pattern: `UserRepository` encapsulates all SQLite reads/writes.
- Zustand store: holds user list and UI state (loading/refreshing/search/tab).
- Hooks: `useUsers` centralizes loading, refresh, search, and CRUD interactions and writes to the store.
- UI: screens and components consume the hook state without direct data access.

This separation keeps data access, business logic, and presentation cleanly isolated.

## Form Validation
- Name is required and must contain only alphabets and spaces.
- Name must be 50 characters or fewer.
- Email is optional; if provided, it must be a valid email format.
- User type (Admin/Manager) is required.

## Testing Strategy
- Unit tests cover pure business logic (validation, filtering, mapping).
- Integration tests cover core actions like add, update, and delete.
- Detox E2E tests are not included due to the additional native setup required.

## Tech Stack
- React Native (0.74)
- TypeScript
- Zustand
- SQLite (`react-native-sqlite-storage`)
- GraphQL (AWS/AppSync style via `aws-amplify`)
- FlashList (`@shopify/flash-list`)
- PagerView (`react-native-pager-view`)
- React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`)
- Jest

## Setup & Run

Install dependencies:
```bash
npm install
```

Configure AWS exports:
Create a new file named `aws-exports.js` in the project root by copying the
structure from `aws-exports.example.js`, then replace the example values with
your real AppSync config (`aws_appsync_graphqlEndpoint`, `aws_appsync_region`,
`aws_appsync_authenticationType`, `aws_appsync_apiKey`).
`aws-exports.js` is git-ignored to avoid committing secrets.

iOS pods:
```bash
cd ios && pod install
```

Run the app:
```bash
npm run ios
# or
npm run android
```

Run tests:
```bash
npm run test -- --runInBand
```

Lint:
```bash
npm run lint
```

## Key Design Decisions
- SQLite for offline support and fast local reads.
- Repository pattern to keep SQL out of UI and simplify testing.
- `useUsers` hook as a single source of user-related state and logic.
- Zustand for lightweight, minimal-boilerplate state management with easy-to-test stores.
- Tabs + PagerView + animation for a smooth, swipeable user segmentation UI.
