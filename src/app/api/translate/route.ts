import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "SARVAM_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { input, source_language_code, target_language_code } = await req.json();

    if (!input || !target_language_code) {
      return NextResponse.json(
        { error: "Missing required fields (input, target_language_code)" },
        { status: 400 }
      );
    }

    // Sarvam translate requires a valid language code (does not accept 'auto')
    // Formal petitions are generated in English, so default source is 'en-IN'
    let sourceCode = source_language_code;
    if (!sourceCode || sourceCode === "auto") {
      sourceCode = "en-IN";
    }

    // If source and target are the same language, no translation needed
    if (sourceCode === target_language_code) {
      return NextResponse.json({ translated_text: input });
    }

    // Split text into paragraphs/chunks to respect the 1000 char limit per call in mayura:v1
    const rawParagraphs = input.split(/\n\s*\n/);
    const chunks: string[] = [];

    for (const para of rawParagraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;

      if (trimmed.length <= 800) {
        chunks.push(trimmed);
      } else {
        // Subdivide unusually long paragraphs by sentences
        const sentences = trimmed.match(/[^.!?]+[.!?]+|\S+/g) || [trimmed];
        let current = "";
        for (const s of sentences) {
          if ((current + " " + s).length <= 800) {
            current = current ? current + " " + s : s;
          } else {
            if (current) chunks.push(current);
            current = s;
          }
        }
        if (current) chunks.push(current);
      }
    }

    // Translate each chunk via Sarvam Mayura API
    const translatedChunks: string[] = [];

    for (const chunk of chunks) {
      const payload = {
        input: chunk,
        source_language_code: sourceCode,
        target_language_code,
        speaker_gender: "Male",
        mode: "formal",
        model: "mayura:v1",
      };

      const response = await fetch("https://api.sarvam.ai/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Sarvam Translate API chunk error:", response.status, errText);
        // Fallback: keep original chunk if single chunk fails
        translatedChunks.push(chunk);
      } else {
        const data = await response.json();
        translatedChunks.push(data.translated_text || chunk);
      }
    }

    const finalTranslatedText = translatedChunks.join("\n\n");

    return NextResponse.json({
      translated_text: finalTranslatedText,
    });
  } catch (error: any) {
    console.error("Translate error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to translate" },
      { status: 500 }
    );
  }
}
