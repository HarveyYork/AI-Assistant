# AI Assistant Mobile App

A React Native Expo app for the AI Assistant prototype.

## Setup

1. Install Node.js from https://nodejs.org (LTS version)

2. Install Expo CLI globally:
   ```
   npm install -g @expo/cli
   ```

3. Navigate to the mobile folder:
   ```
   cd mobile
   ```

4. Install dependencies:
   ```
   npm install
   ```

5. Start the development server:
   ```
   npm start
   ```

6. Use Expo Go app on your phone to scan the QR code, or run on emulator.

## Backend Integration

The app connects to the FastAPI backend running on `http://127.0.0.1:8000`. For physical device or emulator, replace with your computer's IP address in the screens.

## Features

- Voice Assistant: Send text messages to get AI responses
- Calendar: Schedule events with natural language
- Image Analysis: Pick and analyze images
- News Feed: View latest news articles

## Notes

- Ensure the backend is running before using the app
- For image analysis, grant camera roll permissions
- This is a prototype for college project