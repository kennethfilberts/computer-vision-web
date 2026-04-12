"use client";
import { handleUpload } from "@/utils/handle_upload";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="p-10">
      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="bg-gray-200 p-2"
      />
      <button
        onClick={() => handleUpload(file)}
        className="bg-blue-500 text-white p-2"
      >
        Upload Receipt
      </button>
    </div>
  );
}
