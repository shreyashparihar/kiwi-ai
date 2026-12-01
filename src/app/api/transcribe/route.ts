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

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Audio file is required" },
        { status: 400 }
      );
    }

    // Sanitize MIME type: strip codecs parameters (e.g. "audio/webm;codecs=opus" -> "audio/webm")
    let rawType = file.type || "audio/webm";
    let baseMime = rawType.split(";")[0].trim().toLowerCase();

    // Map common browser audio variations to Sarvam-allowed MIME types
    if (baseMime.includes("webm")) {
      baseMime = "audio/webm";
    } else if (baseMime.includes("wav")) {
      baseMime = "audio/wav";
    } else if (baseMime.includes("mp4") || baseMime.includes("m4a")) {
      baseMime = "audio/mp4";
    } else if (baseMime.includes("ogg") || baseMime.includes("opus")) {
      baseMime = "audio/ogg";
    }

    const arrayBuffer = await file.arrayBuffer();
    const cleanBlob = new Blob([arrayBuffer], { type: baseMime });

    const outgoingFormData = new FormData();
    const filename = baseMime === "audio/wav" ? "recording.wav" : "recording.webm";
    outgoingFormData.append("file", cleanBlob, filename);
    outgoingFormData.append("model", "saaras:v4");

    const preferredLang = formData.get("language_code");
    if (preferredLang && typeof preferredLang === "string" && preferredLang !== "auto") {
      outgoingFormData.append("language_code", preferredLang);
    }

    const response = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: outgoingFormData,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Sarvam STT error:", response.status, errText);
      let parsedError = errText;
      try {
        const json = JSON.parse(errText);
        parsedError = json.error?.message || errText;
      } catch {}
      return NextResponse.json(
        { error: `Speech-to-Text error (${response.status}): ${parsedError}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({
      transcript: data.transcript || "",
      language_code: data.language_code || "unknown",
      request_id: data.request_id,
    });
  } catch (error: any) {
    console.error("STT endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to transcribe audio" },
      { status: 500 }
    );
  }
}
