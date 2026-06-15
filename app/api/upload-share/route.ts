import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: "Missing image base64 data" }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ 
        error: "Supabase integration not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment, and ensure a 'poson-cards' public bucket exists." 
      }, { status: 501 });
    }

    // Convert base64 to buffer
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Generate unique ID
    const cardId = crypto.randomUUID();
    const filePath = `cards/${cardId}.png`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('poson-cards')
      .upload(filePath, buffer, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return NextResponse.json({ error: "Failed to upload to storage: " + error.message }, { status: 500 });
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('poson-cards')
      .getPublicUrl(filePath);

    return NextResponse.json({ 
      cardId,
      publicUrl: publicUrlData.publicUrl 
    });

  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
