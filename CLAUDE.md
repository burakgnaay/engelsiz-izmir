# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Engelsiz İzmir** is a React Native + Expo mobile app that shows real-time accessibility status (elevators/escalators) of İzmir Metro and İZBAN train stations. It is a Turkish-language demo app.

## Commands

```bash
npm install          # Install dependencies
npm start            # Start Expo dev server (opens QR code + web/device options)
npm run android      # Launch on Android emulator
npm run ios          # Launch on iOS simulator
npm run web          # Launch in browser
```

No test runner or linter is configured.

**Demo login**: Any phone number (min 10 digits) → any 6-digit OTP code.

## Architecture

### Navigation Structure

```
App.js
  └── AppProvider (AppContext)
        └── RootNavigator
              ├── Auth Stack (unauthenticated)
              │     ├── LoginScreen
              │     └── OTPScreen
              └── MainTabs (authenticated, 5 bottom tabs)
                    ├── HomeScreen
                    ├── MapScreen
                    ├── FavoritesScreen
                    ├── AnnouncementsScreen
                    └── ProfileScreen
```

`RootNavigator` switches between auth stack and main tabs based on `isLoggedIn` from `AppContext`.

### Data Layer

Data flows through `src/data/firestoreService.js`, which tries Firestore first and falls back to `src/data/mockData.js`. The mock data is always available and is the primary data source for the demo.

- **mockData.js**: 24 Metro stations, 41 İZBAN stations, 7 announcements — all with Turkish names and real İzmir coordinates.
- **firebase.js**: Firebase init; credentials are embedded (demo only, project `erisimhat-19165`).
- **AppContext.js**: Global state via React Context — `favorites`, `user`, `isLoggedIn`. All three are persisted to AsyncStorage and rehydrated on app start.

### Station Data Shape

Each station has: `id`, `name`, `type` (`Metro`/`IZBAN`), `line`, `coordinates` (`{lat, lng}`), `asansor` (elevator status), `yuruyenMerdiven` (escalator status), `sonGuncelleme` (last updated timestamp).

Status values: `calisiyor` (working), `calismıyor` (broken), `bilinmiyor` (unknown).

### Map Implementation

`MapScreen` embeds a Leaflet.js map inside a `react-native-webview` by building an HTML string at runtime. Station markers are injected as JavaScript into the WebView. User GPS comes from `expo-location`. Distance is computed with the Haversine formula inside the component.

### Key Files

| File | Role |
|------|------|
| `src/data/AppContext.js` | Global state + AsyncStorage persistence |
| `src/data/firestoreService.js` | Data fetching with Firestore → mockData fallback |
| `src/data/mockData.js` | All station and announcement data |
| `src/components/StationCard.js` | Reusable card used in Home and Favorites |
| `src/navigation/RootNavigator.js` | Auth-gated navigation root |
| `src/navigation/MainTabs.js` | Bottom tab bar definition |

## Design System

| Color | Hex | Usage |
|-------|-----|-------|
| Navy | `#0f2444` | Headers, primary nav, Metro badge |
| Red | `#dc2626` | Buttons, broken status |
| Teal | `#0e7490` | İZBAN badge |
| Green | `#16a34a` | Working status |
| Amber | `#d97706` | Unknown status |
| Slate | `#94a3b8` | Secondary text |

Styling uses React Native `StyleSheet` only — no third-party CSS library. Icons come from `@expo/vector-icons` (Ionicons set).

## Key Constraints

- **Expo Managed Workflow**: No `ios/` or `android/` directories. Native code changes require EAS or ejecting.
- **Turkish UI**: All user-facing strings are in Turkish. Keep new strings in Turkish.
- **Demo limitations**: OTP is not real; favorites reset on app uninstall (AsyncStorage only); `seedFirestore.js` is a one-off utility not wired into the app.
