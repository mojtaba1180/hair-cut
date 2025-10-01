import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import mime from 'mime';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const userImage = formData.get('image') as File;
    const prompt = formData.get('prompt') as string;

    if (!userImage) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await userImage.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');

    // Initialize Gemini AI with custom baseURL
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || 'gen-lang-client-0069321313',
      httpOptions: {
        baseUrl: 'https://api.gapgpt.app/',
      },
    });

    // Use text-only model to avoid quota limits
    // For image generation, you need a paid plan or wait for quota reset
    const config = {
      // responseModalities: ['IMAGE', 'TEXT'] as const,  // Disabled - requires paid plan
    };

    // Changed to stable model with better quota limits
    const model = 'gemini-2.5-flash-image-preview';
    const contents = [
      {
        role: 'user' as const,
        parts: [
          {
            text: prompt || 'Analyze this photo and provide detailed descriptions of how 3 different modern haircut styles would look on this person. For each style, describe the cut, length, texture, and how it would complement their face shape and features.',
          },
          {
            inlineData: {
              mimeType: userImage.type || 'image/jpeg',
              data: base64Image,
            },
          },
        ],
      },
    ];

    const response = await ai.models.generateContentStream({
      model,
      config,
      contents,
    });

    const results: Array<{ type: 'image' | 'text'; data: string; mimeType?: string }> = [];
    let accumulatedText = '';
    
    for await (const chunk of response) {
      if (!chunk.candidates || !chunk.candidates[0].content || !chunk.candidates[0].content.parts) {
        continue;
      }
      
      if (chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
        const inlineData = chunk.candidates[0].content.parts[0].inlineData;
        results.push({
          type: 'image',
          data: inlineData.data || '',
          mimeType: inlineData.mimeType,
        });
      } else if (chunk.text) {
        accumulatedText += chunk.text;
        results.push({
          type: 'text',
          data: chunk.text,
        });
      }
    }

    // Parse markdown images from accumulated text (GapGPT format)
    const markdownImageRegex = /!\[([^\]]*)\]\((data:image\/([^;]+);base64,([^)]+))\)/g;
    const matches = [...accumulatedText.matchAll(markdownImageRegex)];
    
    if (matches.length > 0) {
      // Extract images from markdown
      const images = matches.map(match => ({
        type: 'image' as const,
        data: match[4], // base64 data
        mimeType: `image/${match[3]}`, // image/png, image/jpeg, etc.
      }));
      
      // Remove markdown image syntax from text results and combine consecutive text
      let cleanedText = accumulatedText.replace(markdownImageRegex, '').trim();
      
      return NextResponse.json({ 
        text: cleanedText,
        images,
        results: [...images] // Return images first
      });
    }

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error('Error generating haircut:', error);
    
    // Handle quota exceeded errors
    if (error?.status === 429 || error?.code === 429) {
      return NextResponse.json(
        { 
          error: 'API quota exceeded', 
          details: 'You have exceeded the free tier quota. Please wait a few minutes and try again, or upgrade to a paid plan for higher limits.',
          retryAfter: 60 // seconds
        },
        { status: 429 }
      );
    }
    
    // Handle invalid API key
    if (error?.status === 400 || error?.code === 400) {
      return NextResponse.json(
        { 
          error: 'Invalid API key', 
          details: 'Please check your GEMINI_API_KEY in .env.local file. Get a valid key from https://aistudio.google.com/app/apikey'
        },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to generate haircut styles', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
