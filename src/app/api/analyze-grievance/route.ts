import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { complaint, language, location, citizen_name, citizen_contact } = body;

    if (!complaint || typeof complaint !== "string" || !complaint.trim()) {
      return NextResponse.json(
        { error: "Complaint text is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "SARVAM_API_KEY is not configured in server environment" },
        { status: 500 }
      );
    }

    const systemPrompt = `You are JanSuno AI, an Indian citizen grievance detection, classification, and drafting engine.
Understand unstructured citizen complaints in any Indian language (Hindi, Marathi, English, Tamil, Telugu, Bengali, etc.).

Analyze the complaint and return ONLY a valid JSON object matching this exact structure:
{
  "is_grievance": boolean,
  "grievance_title": "Concise summary title (under 10 words)",
  "department": "One of: Municipal Corporation, Water Supply Department, Electricity Department, Public Works Department, Police Department, Health Department, Education Department, Transport Department, Sanitation Department, Revenue Department, Other Government Department",
  "category": "Specific category e.g. Water Contamination, Road Damage, Power Outage, Waste Accumulation, Public Safety",
  "priority": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "severity_score": integer from 0 to 100,
  "detected_language": "Detected language e.g. Marathi, Hindi, English, Tamil",
  "summary": "Clear, objective summary of the citizen's grievance in 2-3 sentences",
  "problem_statement": "Detailed factual statement of the issue based strictly on the complaint",
  "key_issues": ["Issue 1", "Issue 2", "Issue 3"],
  "affected_people": "Who is affected (e.g., Local residents, School children, Commuters, Entire ward)",
  "location": "Location mentioned in complaint or provided: '${location || ""}'",
  "reason_for_priority": "Explicit explanation why this priority level was assigned",
  "recommended_action": "Specific administrative steps the responsible officer/department should execute",
  "formal_subject": "Formal official subject line for administrative submission",
  "formal_complaint": "A complete, professionally formatted formal grievance petition ready for submission to the concerned department, including date, salutation, complainant context (${citizen_name ? `Name: ${citizen_name}` : "Concerned Citizen"}), problem background, impact, requested urgent remediation, and formal closing.",
  "confidence": integer from 0 to 100
}

Rules:
- LOW: Minor inconvenience.
- MEDIUM: Noticeable issue needing timely attention without immediate acute hazard.
- HIGH: Significant public disruption, health risk, or essential utility cutoff.
- CRITICAL: Direct threat to life, public safety, or widespread emergency.
- Do not make every complaint critical; explain the exact reasoning.
- Never hallucinate unmentioned laws, fake case numbers, or fictitious facts.
- Output strictly raw JSON, no markdown codeblocks, no surrounding text.`;

    const userPrompt = `Citizen Complaint:
"${complaint}"

Additional Metadata:
- Citizen Name: ${citizen_name || "Not provided"}
- Location Provided: ${location || "Not provided"}
- Preferred Language: ${language || "Auto-detect"}`;

    const response = await fetch("https://api.sarvam.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: "sarvam-105b-conversations",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Sarvam API error:", response.status, errText);
      return NextResponse.json(
        { error: `Sarvam API returned error (${response.status}): ${errText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";

    // Parse JSON cleanly, stripping potential markdown blocks
    let cleaned = rawContent.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      // Fallback regex extraction if model enclosed JSON with prose
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Failed to parse AI response as JSON");
      }
    }

    const refId = `JS-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const result = {
      id: refId,
      created_at: new Date().toISOString(),
      original_complaint: complaint,
      citizen_name: citizen_name || "",
      citizen_contact: citizen_contact || "",
      location: parsed.location || location || "Not specified",
      ...parsed,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error analyzing grievance:", error);
    return NextResponse.json(
      { error: error.message || "Failed to analyze grievance" },
      { status: 500 }
    );
  }
}

