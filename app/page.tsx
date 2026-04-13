"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Loader2, Receipt, MessageSquare, Send } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [parsedReceipt, setParsedReceipt] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<
    { role: string; text: string }[]
  >([]);
  const [isAsking, setIsAsking] = useState(false);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleUploadClick = async () => {
    if (!file) return;
    setIsUploading(true);
    setError(null);
    setParsedReceipt(null);

    try {
      const base64Image = await fileToBase64(file);

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Image }),
      });

      const data = await response.json();
      console.log("API Response:", data);
      if (!response.ok) throw new Error(data.error || "Upload failed");

      setParsedReceipt(data.extractedData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) return;

    const userMessage = question;
    setChatHistory((prev) => [...prev, { role: "user", text: userMessage }]);
    setQuestion("");
    setIsAsking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessage }),
      });

      const data = await response.json();
      setChatHistory((prev) => [...prev, { role: "ai", text: data.answer }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { role: "ai", text: "Sorry, I encountered an error." },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted p-8 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="shadow-lg rounded-2xl border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="w-5 h-5" /> Upload Receipt
              </CardTitle>
              <CardDescription>
                Upload a food receipt to extract data using AI Vision.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                disabled={isUploading}
              />
              <Button
                className="w-full"
                onClick={handleUploadClick}
                disabled={!file || isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing
                    AI...
                  </>
                ) : (
                  "Extract with AI"
                )}
              </Button>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </CardContent>
          </Card>

          {parsedReceipt && (
            <Card className="shadow-lg rounded-2xl border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="text-lg text-green-800">
                  Extraction Success
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Merchant:</strong> {parsedReceipt.merchant_name}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(parsedReceipt.purchase_date).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Total:</strong> Rp. {parsedReceipt.total_amount}
                  </p>
                  <div className="mt-4 border-t pt-2">
                    <p className="font-semibold mb-1">Items:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      {parsedReceipt.items?.map((item: any, i: number) => (
                        <li key={i}>
                          {item.item_name} - Rp. {item.price}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="shadow-lg rounded-2xl border-none flex flex-col max-h-200 overflow-hidden">
          <CardHeader className="border-b rounded-t-2xl">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Financial AI Assistant
            </CardTitle>
            <CardDescription>
              Ask about your past food expenses.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 ? (
              <div className="text-center text-slate-400 justify-center items-center flex flex-col">
                <p>Try asking:</p>
                <p className="italic text-sm mt-2">
                  "What food did I buy yesterday?"
                </p>
                <p className="italic text-sm">
                  "Give me total expenses for food on June 20"
                </p>
              </div>
            ) : (
              chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`p-3 max-w-[80%] rounded-xl text-sm ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-slate-200 text-slate-800 rounded-bl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            {isAsking && (
              <div className="flex justify-start">
                <div className="p-3 bg-slate-200 rounded-xl rounded-bl-none">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                </div>
              </div>
            )}
          </CardContent>

          <div className="p-4 border-t rounded-b-2xl flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Where did I buy hamburger..."
              onKeyDown={(e) => e.key === "Enter" && handleAskQuestion()}
              disabled={isAsking}
            />
            <Button
              onClick={handleAskQuestion}
              disabled={isAsking || !question.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
