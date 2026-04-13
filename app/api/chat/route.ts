import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { determineDbQuery, summarizeDbResults } from "@/lib/ollama-model";
import { format } from "date-fns";

export async function POST(req: Request) {
  const { prompt } = await req.json();
  const today = format(new Date(), "yyyy-MM-dd");

  try {
    const agentDecision = await determineDbQuery(prompt, today);
    console.log("AGENT DECISION:", agentDecision);

    if (!agentDecision.needs_db) {
      return NextResponse.json({ answer: agentDecision.conversational_reply });
    }

    const receipts = await prisma.receiptItem.findMany();

    const finalAnswer = await summarizeDbResults(receipts, prompt);
    return NextResponse.json({ answer: finalAnswer });
  } catch (error: any) {
    return NextResponse.json(
      {
        answer:
          "Sorry, I encountered an internal error processing your request.",
      },
      { status: 500 },
    );
  }
}
