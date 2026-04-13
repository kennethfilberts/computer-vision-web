import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { extractReceiptData } from "@/lib/ollama-model";

export async function POST(req: Request) {
  const { imageBase64 } = await req.json();

  try {
    const extractedData = await extractReceiptData(imageBase64);

    await prisma.receipt.create({
      data: {
        merchant_name: extractedData.merchant_name,
        purchase_date: new Date(extractedData.purchase_date),
        total_amount: extractedData.total_amount,
        items: {
          create: (extractedData.items || []).map((item: any) => ({
            item_name: item.item_name || "Unknown Item",
            price: parseFloat(item.price) || 0,
          })),
        },
      },
    });

    return NextResponse.json({ success: true, extractedData });
  } catch (error: any) {
    console.error("🔥 FATAL UPLOAD ERROR:", error.message || error);
    
    return NextResponse.json(
      { error: "Failed to process receipt" },
      { status: 500 },
    );
  }
}
