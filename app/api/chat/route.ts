import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 6000;
const MAX_CONTEXT_LENGTH = 3000;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type LearningMode = "text" | "audio" | "visual" | "combined";

function isValidMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Record<string, unknown>;
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0 &&
    message.content.length <= MAX_MESSAGE_LENGTH
  );
}

function safeString(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function getLearningMode(value: unknown): LearningMode {
  if (
    value === "text" ||
    value === "audio" ||
    value === "visual" ||
    value === "combined"
  ) {
