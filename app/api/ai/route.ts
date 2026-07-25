import { NextRequest, NextResponse } from "next/server";

type IncomingMessage = {
  role?: string;
  text?: string;
};

const fallbackReplies = {
  reply:
    "Hi Alex — yes, we can restore access safely while we correct the SAML configuration. I’ve enabled a temporary admin bypass for your two workspace owners, valid for 60 minutes. Please sign in with email and password, then update the Audience URI under Settings → Security → SSO. I’ll stay on this incident and verify the next login attempt with you.",
  summarize:
    "Enterprise customer Northstar Labs has 24 agents locked out after enabling SSO. Error: SAML assertion audience mismatch. Customer needs an immediate access workaround. Maya owns the incident and has confirmed failed SAML attempts. High churn risk due to live operational impact.",
  tone:
    "Hi Alex — I completely understand the urgency, especially with 24 agents waiting to begin their shifts. We can restore access safely while we correct the SAML configuration. I’m enabling a temporary admin bypass now and will stay with you until the team is fully operational.",
} as const;

function getFallback(action: string) {
  return fallbackReplies[action as keyof typeof fallbackReplies] ?? fallbackReplies.reply;
}

function extractText(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const response = payload as {
    output_text?: string;
    output?: Array<{ content?: Array<{ text?: string }> }>;
  };
  if (response.output_text) return response.output_text;
  return (
    response.output
      ?.flatMap((item) => item.content ?? [])
      .map((item) => item.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

export async function POST(request: NextRequest) {
  let body: {
    action?: string;
    customer?: string;
    subject?: string;
    draft?: string;
    messages?: IncomingMessage[];
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const action = ["reply", "summarize", "tone"].includes(body.action ?? "")
    ? body.action!
    : "reply";
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ text: getFallback(action), mode: "demo" });
  }

  const transcript = (body.messages ?? [])
    .slice(-12)
    .map((message) => `${message.role === "agent" ? "Support agent" : "Customer"}: ${(message.text ?? "").slice(0, 1800)}`)
    .join("\n\n");

  const tasks: Record<string, string> = {
    reply:
      "Draft the next customer-facing reply. Be calm, precise, empathetic and action-oriented. Do not invent policies, refunds, access or completed actions. If information is missing, state the next concrete diagnostic step. Return only the reply.",
    summarize:
      "Write a concise internal support summary with impact, customer intent, actions taken, current blocker, SLA risk and the recommended next step. Return one compact paragraph.",
    tone:
      `Improve this draft for clarity, empathy and confidence while preserving every factual claim. Return only the improved reply.\n\nDraft: ${(body.draft ?? "").slice(0, 4000)}`,
  };

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.6-sol",
        store: false,
        max_output_tokens: 500,
        input: [
          {
            role: "system",
            content: [
              {
                type: "input_text",
                text: "You are Lumen Copilot, an enterprise customer-support assistant. Follow the requested task exactly. Protect customer data, avoid unsupported claims, and keep the response ready for an experienced support agent.",
              },
            ],
          },
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: `Customer: ${(body.customer ?? "Customer").slice(0, 120)}\nSubject: ${(body.subject ?? "Support request").slice(0, 240)}\n\nConversation:\n${transcript}\n\nTask:\n${tasks[action]}`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json({
        text: getFallback(action),
        mode: "demo",
      });
    }

    const payload = await response.json();
    const text = extractText(payload);
    return NextResponse.json({
      text: text || getFallback(action),
      mode: text ? "live" : "demo",
    });
  } catch {
    return NextResponse.json({ text: getFallback(action), mode: "demo" });
  }
}
