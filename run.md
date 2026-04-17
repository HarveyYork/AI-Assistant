# AI Assistant Project - Run Instructions

This guide provides step-by-step instructions to set up and run the AI Assistant project on both laptop and mobile devices. The project consists of a FastAPI backend, a React Native mobile app, and a basic web interface.

## Prerequisites

### For Laptop (Backend and Web Development)
- **Python 3.9+**: Download from [python.org](https://www.python.org/downloads/). Ensure `pip` is installed.
- **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/). This includes `npm`.
- **Git**: For cloning repositories if needed. Download from [git-scm.com](https://git-scm.com/).
- **Virtual Environment**: Python's `venv` (built-in) or `virtualenv`.
- **Text Editor/IDE**: VS Code recommended for editing code.

### For Mobile Development and Testing
- **Expo CLI**: Install globally via npm: `npm install -g @expo/cli`.
- **Android Studio** (for Android emulator): Download from [developer.android.com/studio](https://developer.android.com/studio). Includes Android SDK.
- **Xcode** (for iOS simulator, macOS only): Download from Mac App Store.
- **Physical Device** (optional): For testing on real devices, ensure your computer and device are on the same Wi-Fi network.

### System Requirements
- **RAM**: Minimum 8GB, recommended 16GB for smooth AI model loading.
- **Storage**: 5GB free space for dependencies and models.
- **OS**: Windows, macOS, or Linux for laptop; Android/iOS for mobile.

## Backend Setup (FastAPI)

1. **Navigate to the Backend Directory**:
   ```
   cd backend
   ```

2. **Create a Virtual Environment**:
   ```
   python -m venv venv
   ```

3. **Activate the Virtual Environment**:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. **Install Dependencies**:
   ```
   pip install -r requirements.txt
   ```
   This installs FastAPI, transformers, OpenCV, and other libraries. Note: The first run may download AI models (e.g., GPT-2), which can take time.

5. **Run the Backend Server**:
   ```
   python main.py
   ```
   The server starts on `http://127.0.0.1:8001`. You should see "Starting FastAPI app" and router inclusion messages.

6. **Verify Backend**:
   - Open a browser and go to `http://127.0.0.1:8001/`.
   - You should see: `{"message": "AI Assistant API", "status": "running"}`
   - Check health: `http://127.0.0.1:8001/health` → `{"status": "healthy"}`

## Mobile App Setup (React Native with Expo)

1. **Navigate to the Mobile Directory**:
   ```
   cd mobile
   ```

2. **Install Dependencies**:
   ```
   npm install
   ```
   This installs React Native, Expo, Axios, and navigation libraries.

3. **Start the Expo Development Server**:
   ```
   npx expo start
   ```
   This opens the Expo Developer Tools in your browser.

4. **Run on Emulator/Simulator**:
   - **Android**: Press `a` in the terminal or click "Run on Android device/emulator" in Expo Tools. Ensure Android Studio is set up.
   - **iOS**: Press `i` (macOS only) or click "Run on iOS simulator".
   - **Web**: Press `w` for web preview.

5. **Run on Physical Device**:
   - Install the Expo Go app from the App Store (iOS) or Google Play (Android).
   - Scan the QR code shown in the Expo Developer Tools with your phone's camera (or Expo Go app).
   - **Important**: For the app to connect to the backend, update the API host in the Settings screen to your computer's LAN IP (e.g., `http://192.168.1.100:8001`). Find your IP using `ipconfig` (Windows) or `ifconfig` (macOS/Linux).

## Web Interface Setup (Optional)

1. **Navigate to the Web Directory**:
   ```
   cd web
   ```

2. **Run the Web Server**:
   ```
   python server.py
   ```
   This starts a simple server on `http://127.0.0.1:8080`.

3. **Access the Web Interface**:
   - Open `http://127.0.0.1:8080` in a browser.
   - Note: The web interface is basic and may not have full functionality.

## Running the Full Project

1. **Start Backend First**:
   - Ensure the backend is running on port 8001.

2. **Start Mobile App**:
   - Run `npx expo start` in the mobile directory.
   - Launch on emulator, simulator, or device.

3. **Configure Mobile API Host**:
   - In the mobile app, go to Settings and set the backend host to your computer's IP (e.g., `http://192.168.1.100:8001`).

4. **Test Features**:
   - **Voice/Chat**: Send messages and receive AI responses.
   - **Calendar**: Schedule events using natural language.
   - **Image Analysis**: Pick an image and analyze it.
   - **News Feed**: Refresh to load news from RSS feeds.

5. **Stop Servers**:
   - Backend: Ctrl+C in terminal.
   - Mobile: Ctrl+C in Expo terminal.

## Common Mistakes and Troubleshooting

### Backend Issues
- **Error: "ModuleNotFoundError"**: Ensure virtual environment is activated and dependencies are installed (`pip install -r requirements.txt`).
- **AI Model Loading Fails**: Check internet connection; models download on first use. If slow, use a smaller model or local cache.
- **Port 8001 Already in Use**: Kill the process using the port or change the port in `main.py` (e.g., `uvicorn.run(app, host="127.0.0.1", port=8002)`).
- **CORS Errors**: The backend allows all origins for development, but in production, specify allowed origins in `main.py`.

### Mobile App Issues
- **Expo Not Starting**: Ensure Node.js is installed and `npx expo start` is run from the mobile directory.
- **Cannot Connect to Backend**: 
  - On emulator: Use `http://10.0.2.2:8001` (Android) or `http://127.0.0.1:8001` (iOS simulator).
  - On physical device: Use your computer's LAN IP (e.g., `http://192.168.1.100:8001`). Ensure firewall allows connections.
- **Image Picker Not Working**: Grant camera/gallery permissions in device settings.
- **Build Errors**: Clear Expo cache: `npx expo start --clear`.

### General Issues
- **Python Version Mismatch**: Use Python 3.9+. Check with `python --version`.
- **Node.js Version Issues**: Use Node.js 18+. Update if needed.
- **Virtual Environment Not Activating**: On Windows, use `venv\Scripts\activate` (not `venv/bin/activate`).
- **Network Issues**: Ensure backend and mobile are on the same network. Disable VPN if interfering.
- **AI Responses Not Working**: Check if transformers library loaded models. Fallback responses should work if models fail.
- **News Feed Empty**: RSS feeds may be down; check internet or use different feeds in `news.py`.
- **Performance Slow**: Close other apps; AI models require RAM. Use smaller models for testing.

### Debugging Tips
- **Check Logs**: Backend logs print to console; mobile logs in Expo terminal or device console.
- **Test Endpoints**: Use tools like Postman to test API endpoints (e.g., `POST http://127.0.0.1:8001/voice/respond` with JSON body).
- **Restart Everything**: If issues persist, restart backend, clear Expo cache, and reinstall dependencies.
- **Update Dependencies**: Run `pip install --upgrade -r requirements.txt` and `npm update` periodically.

If you encounter issues not covered here, check the project documentation or search for error messages online.