# YouTube Vision - Sentiment Analysis & AI Suggestion Platform

## Overview
This platform extracts YouTube comments from any valid video URL and uses the Google Gemini 1.5 Flash AI to perform intelligent sentiment analysis and generate video ideas based on audience feedback.

## Setup Procedure

### 1. Prerequisites
You need Node.js installed on your machine.

### 2. Get API Keys
You will need two API keys from Google Cloud:

**A. YouTube Data API v3 Key:**
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project or select an existing one.
3. Enable the **YouTube Data API v3** in the API library.
4. Go to **APIs & Services > Credentials** and create an API Key.

**B. Google Gemini API Key:**
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API key** and create a new key.

### 3. Environment Variables
Create a file named `.env.local` in the root of the project (`youtube-sentiment/.env.local`).
Add the following lines to the file, replacing the placeholder text with your actual keys:

```ini
YOUTUBE_API_KEY=your_youtube_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Running the App
1. Open your terminal in the `youtube-sentiment` folder.
2. Install dependencies (if not already done):
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

## Architecture Details
- **Frontend/Backend:** Next.js with React 19 and Server API Routes.
- **Styling:** Tailwind CSS V4 for a premium UI.
- **AI Processing:** Google Gemini 1.5 Flash via REST API.
- **Data Source:** YouTube Data API v3 `commentThreads` endpoint.
