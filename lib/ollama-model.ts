import { Ollama } from "ollama";

const ollama = new Ollama({ 
  host: process.env.OLLAMA_BASE_URL 
});
const MODEL_NAME = "kimi-k2.5:cloud";

function extractJsonFromText(text: string): any {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : {};
}

export async function extractReceiptData(base64Image: string) {
  const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

  const response = await ollama.chat({
    model: MODEL_NAME,
    messages: [
      {
        role: "system",
        content: `You are a strict data extraction AI. You MUST respond with ONLY raw JSON. Do not add any conversational text.
        Schema required: 
        {
          "merchant_name": "string", 
          "purchase_date": "YYYY-MM-DD", 
          "total_amount": number, 
          "items": [{"item_name": "string", "price": number}]
        }`,
      },
      {
        role: "user",
        content: "Extract this receipt.",
        images: [cleanBase64],
      },
    ],
  });

  return extractJsonFromText(response.message.content);
}

export async function determineDbQuery(prompt: string, todayDate: string) {
  const response = await ollama.chat({
    model: MODEL_NAME,
    messages: [
      {
        role: "system",
        content: `Evaluate the user's question and decide if you need to query the database.
        You MUST respond with ONLY a JSON object using this exact schema:
        {
          "needs_db": boolean,
          "conversational_reply": "If needs_db is false, put your answer here. If true, leave empty."
        }`,
      },
      { role: "user", content: prompt },
    ],
  });

  return extractJsonFromText(response.message.content);
}

export async function summarizeDbResults(dbData: any, originalPrompt: string) {
  const response = await ollama.chat({
    model: MODEL_NAME,
    messages: [
      {
        role: "system",
        content: `Answer the user's question accurately using ONLY this JSON database data: ${JSON.stringify(dbData)}, but answer in a conversational manner. Do not just repeat the data, but synthesize it into a helpful response. Always answer based on the data provided, and do not make up information.`,
      },
      { role: "user", content: originalPrompt },
    ],
  });

  return response.message.content;
}
