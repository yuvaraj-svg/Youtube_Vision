import { NextResponse } from 'next/server';

export const maxDuration = 60; // Allow more time for AI processing

export async function POST(req: Request) {
  try {
    const { videoUrl } = await req.json();

    if (!videoUrl) {
      return NextResponse.json({ error: 'Video URL is required' }, { status: 400 });
    }

    // Extract Video ID
    const videoIdMatch = videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    if (!videoId) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
    }

    const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!YOUTUBE_API_KEY || !GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API Keys are not configured on the server.' }, { status: 500 });
    }

    // 1. Fetch Comments from YouTube
    const ytUrl = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=100&key=${YOUTUBE_API_KEY}`;
    const ytResponse = await fetch(ytUrl);
    const ytData = await ytResponse.json();

    if (!ytResponse.ok) {
      console.error('YouTube API Error:', ytData);
      return NextResponse.json({ error: 'Failed to fetch YouTube comments. Ensure the video exists, has comments enabled, and the API key is valid.' }, { status: ytResponse.status });
    }

    if (!ytData.items || ytData.items.length === 0) {
      return NextResponse.json({ error: 'No comments found on this video.' }, { status: 404 });
    }

    const comments = ytData.items.map((item: any) => item.snippet.topLevelComment.snippet.textOriginal);
    
    // Concatenate comments into a single string for analysis (truncate if too long, though Flash handles up to 1M tokens)
    const commentsText = comments.join('\n\n---\n\n');

    // 2. Analyze Comments with Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const prompt = `
      You are an expert AI sentiment analyzer and content strategist. 
      Analyze the following YouTube comments from a single video.
      
      Respond STRICTLY with a JSON object in this exact format, with no markdown formatting or backticks around it:
      {
        "overallScore": number (0-100, where 100 is most positive),
        "sentimentBreakdown": {
          "positive": number (percentage),
          "neutral": number (percentage),
          "negative": number (percentage)
        },
        "keyThemes": ["theme 1", "theme 2", "theme 3"],
        "suggestions": ["suggested video topic 1", "suggested video topic 2"]
      }

      Comments:
      ${commentsText}
    `;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    const geminiData = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error('Gemini API Error:', geminiData);
      return NextResponse.json({ error: 'Failed to process AI sentiment analysis.' }, { status: geminiResponse.status });
    }

    let analysisResult;
    try {
      let rawText = geminiData.candidates[0].content.parts[0].text;
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      analysisResult = JSON.parse(rawText);
    } catch (e) {
      console.error('Failed to parse Gemini response:', e);
      // Fallback response if AI doesn't output valid JSON
      analysisResult = {
        overallScore: 50,
        sentimentBreakdown: { positive: 33, neutral: 34, negative: 33 },
        keyThemes: ["AI Analysis Error: Could not parse response"],
        suggestions: ["Check the raw API output"]
      };
    }

    return NextResponse.json({
      videoId,
      commentCount: comments.length,
      analysis: analysisResult
    });

  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: 'An unexpected server error occurred.' }, { status: 500 });
  }
}
