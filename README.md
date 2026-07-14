# GoMove App — React Native + Expo

Mobile app for GoMove fitness, built with **React Native and Expo**, without TypeScript and without custom Babel configuration.

## Compatibility

Prepared for Expo Go / Expo SDK 54:

```json
{
  "expo": "~54.0.8",
  "react-native": "0.81.5",
  "react": "19.1.0"
}
```

## How to run

```bash
cd gomove-app
npm install
npm start
```

## Configure the API URL

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Set:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

Notes:

- iOS Simulator: `http://localhost:3000/api/v1`
- Android Emulator: `http://10.0.2.2:3000/api/v1`
- Expo Go on a physical device: use your machine's LAN IP, for example:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.10:3000/api/v1
```

## Expected backend

This app consumes the API at:

```txt
../gomove-api
```

Before testing the app, start the API:

```bash
cd ../gomove-api
cp .env.example .env
npm install
docker compose up -d
npm run seed
npm run dev
```

## Implemented flow (MVP)

- onboarding;
- magic-link / email login with deep link `gomove://auth/callback?token=`;
- home with week progress and plan CTA;
- exercises list with region filters;
- exercise detail (PRO video lock);
- multi-step questionnaire → create plan;
- active plan with mark complete;
- profile with PRO badge and logout;
- PRO pricing tease screen.

## Structure

```txt
src/
├── api/
├── components/
├── config/
├── context/
├── navigation/
├── screens/
└── theme/
```

## Notes

- Custom stack navigation via Context (no React Navigation).
- Session persisted with SecureStore / localStorage (`gomove_session_v1`).
- Light GoMove brand theme (green primary on soft mint background).
