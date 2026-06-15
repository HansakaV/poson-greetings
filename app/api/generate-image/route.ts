import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60; // Next.js serverless function timeout

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const { subject, language, message } = await req.json();

    if (!subject || !language || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const prompt = `A high-resolution digital greeting card optimized for the Poson festival. The central subject must be a beautifully detailed ${subject} rendered in a serene, meditative aesthetic. The artistic style must feature a breathtaking combination of vibrant gold, deep saffron, and burnt orange watercolor and ink splashes radiating outwards over a clean, textured light grey wood plank background. The composition must be perfectly centered with elegant lighting. In the lower-third area of the canvas, render the text '${message}' in a premium, elegant ${language} typographic script.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        const imageUrl = `data:image/png;base64,${base64EncodeString}`;
        return NextResponse.json({ imageUrl });
      }
    }

    return NextResponse.json({ error: "No image found in response" }, { status: 500 });
  } catch (error: any) {
    console.error("Error generating image:", error);
    return NextResponse.json({ error: "Failed to generate image" }, { status: 500 });
  }
}
