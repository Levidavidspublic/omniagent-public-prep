import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { requireConfig, serverClient } from "@/lib/data/client";
import { sessionErrorKind } from "@/lib/data/session";
import { chatTranscriptWrite } from "@/lib/insforge/chat-transcript";
import {
  createWorkChatSafetyClassifier,
  type WorkChatEnv,
  type WorkChatMessage,
  workChat,
} from "@/lib/insforge/work-chat";
import { protectedSessionAllowed, serverSurfaceInput } from "@/lib/noir/surface";
import { waitlistEmailApproved } from "@/lib/data/waitlist";

const CHAT_COLUMNS = "id, created_at, title, messages";
const REQUEST_TIMEOUT_MS = 100_000;

function chatEnv(): WorkChatEnv {
  return {
    AI_PROVIDER: process.env.AI_PROVIDER,
    AI_BASE_URL: process.env.AI_BASE_URL,
    AI_API_KEY: process.env.AI_API_KEY,
    AI_MODEL: process.env.AI_MODEL,
    CHAT_MODEL: process.env.CHAT_MODEL,
    DEEPINFRA_API_KEY: process.env.DEEPINFRA_API_KEY,
    TOGETHER_API_KEY: process.env.TOGETHER_API_KEY,
    REFUSELESS_BASE_URL: process.env.REFUSELESS_BASE_URL,
    REFUSELESS_API_KEY: process.env.REFUSELESS_API_KEY,
    REFUSELESS_MODEL: process.env.REFUSELESS_MODEL,
    BEAM_BASE_URL: process.env.BEAM_BASE_URL,
    BEAM_API_KEY: process.env.BEAM_API_KEY,
    BEAM_MODEL: process.env.BEAM_MODEL,
  };
}

async function admittedClient(request: NextRequest) {
  const config = requireConfig();
  if (!config) {
    return null;
  }
  const client = await serverClient(config);
  const current = await client.auth.getCurrentUser();
  if (current.error || !current.data?.user?.id) {
    return null;
  }
  if (
    !(await protectedSessionAllowed(
      serverSurfaceInput(request.headers.get("host")),
      current.data.user,
      waitlistEmailApproved
    ))
  ) {
    return null;
  }
  return { client, user: current.data.user };
}

function isMessages(value: unknown): value is WorkChatMessage[] {
  return (
    Array.isArray(value) &&
    value.length <= 20 &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        ((item as WorkChatMessage).role === "user" ||
          (item as WorkChatMessage).role === "assistant") &&
        typeof (item as WorkChatMessage).content === "string" &&
        (item as WorkChatMessage).content.length <= 20_000
    )
  );
}

export async function GET(request: NextRequest) {
  try {
    const admitted = await admittedClient(request);
    if (!admitted) {
      return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
    }
    const result = await admitted.client.database
      .from("insforge_conversations")
      .select(CHAT_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(50);
    if (result.error || !Array.isArray(result.data)) {
      throw new Error("conversation read failed");
    }
    return NextResponse.json({ conversations: result.data });
  } catch (error) {
    const status = sessionErrorKind(error) === "unavailable" ? 503 : 500;
    return NextResponse.json({ error: "unavailable" }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admitted = await admittedClient(request);
    if (!admitted) {
      return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
    }
    const body: unknown = await request.json();
    const input = body as { conversationId?: unknown; message?: unknown };
    if (
      typeof input.message !== "string" ||
      !input.message.trim() ||
      input.message.length > 20_000
    ) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }

    const conversationId =
      typeof input.conversationId === "string" && /^[0-9a-f-]{36}$/i.test(input.conversationId)
        ? input.conversationId
        : randomUUID();
    const existing = await admitted.client.database
      .from("insforge_conversations")
      .select(CHAT_COLUMNS)
      .eq("id", conversationId)
      .maybeSingle();
    if (existing.error) {
      throw new Error("conversation read failed");
    }
    const row = existing.data as { messages?: unknown } | null;
    if (row && !isMessages(row.messages)) {
      throw new Error("invalid stored conversation");
    }
    const latest: WorkChatMessage = { role: "user", content: input.message.trim() };
    const messages: WorkChatMessage[] = [
      ...(row && isMessages(row.messages) ? row.messages : []),
      latest,
    ].slice(-20);

    const env = chatEnv();
    const result = await workChat({
      messages,
      env,
      timeoutMs: REQUEST_TIMEOUT_MS,
      authorize: async () => ({
        granted: true,
        prompt:
          "You are OmniAgent Work, a helpful research assistant. Answer the user's request directly and accurately.",
      }),
      classify: createWorkChatSafetyClassifier({ env, timeoutMs: REQUEST_TIMEOUT_MS }),
    });
    if (result.status === "error") {
      const status = result.code === "CHAT_CSAM_BLOCKED" ? 400 : 503;
      return NextResponse.json({ error: result.code }, { status });
    }

    const write = chatTranscriptWrite({
      existing: Boolean(row),
      conversationId,
      ownerId: admitted.user.id,
      messages,
      reply: result.text,
    });
    const saved = write.kind === "update"
      ? await admitted.client.database
          .from("insforge_conversations")
          .update(write.row)
          .eq("id", conversationId)
      : await admitted.client.database.from("insforge_conversations").insert([write.row]);
    if (saved.error) {
      throw new Error("conversation write failed");
    }

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(result.text));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        "x-conversation-id": conversationId,
      },
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
