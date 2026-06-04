"use client";

import { useState, useRef } from "react";

interface ParsedCourse { name: string; currentGrade: number; }
interface ParsedAssignment { title: string; courseName: string; dueDate: string; estimatedMinutes: number; pointsPossible: number; }

interface Props {
  mode: "courses" | "assignments";
  onParsed: (data: { courses?: ParsedCourse[]; assignments?: ParsedAssignment[] }) => void;
}

export default function ScreenshotUploader({ mode, onParsed }: Props) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setState("error");
      setMessage("Please upload an image file (PNG, JPG, etc.)");
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setState("loading");
    setMessage(`Claude is reading your ${mode === "courses" ? "gradebook" : "assignments"}…`);

    const formData = new FormData();
    formData.append("screenshot", file);
    formData.append("mode", mode);

    try {
      const res = await fetch("/api/parse/screenshot", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      const count = mode === "courses" ? data.courses?.length : data.assignments?.length;
      if (!count) {
        setState("error");
        setMessage("Claude couldn't find any data in that screenshot. Try a clearer image.");
        return;
      }

      setState("done");
      setMessage(`Found ${count} ${mode === "courses" ? "course" + (count !== 1 ? "s" : "") : "assignment" + (count !== 1 ? "s" : "")} — review and save below.`);
      onParsed(data);
    } catch {
      setState("error");
      setMessage("Something went wrong. Try again.");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="space-y-3">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          state === "loading" ? "border-purple-300 bg-purple-50 cursor-wait" :
          state === "done" ? "border-green-300 bg-green-50" :
          state === "error" ? "border-red-300 bg-red-50" :
          "border-purple-200 bg-[#F5F3FF] hover:border-purple-400 hover:bg-purple-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />

        {preview && state !== "idle" && (
          <img src={preview} alt="Preview" className="w-24 h-16 object-cover rounded-lg mx-auto mb-3 opacity-60" />
        )}

        {state === "idle" && (
          <div className="space-y-2">
            <div className="text-3xl">📸</div>
            <p className="font-bold text-gray-700 text-sm">
              Drop a screenshot here or click to upload
            </p>
            <p className="text-xs text-gray-400">
              {mode === "courses"
                ? "Works with Aeries, PowerSchool, Canvas, Infinite Campus"
                : "Works with Canvas assignments, syllabi, or any homework list"}
            </p>
          </div>
        )}

        {state === "loading" && (
          <div className="space-y-2">
            <div className="text-3xl animate-pulse">🔍</div>
            <p className="font-bold text-purple-700 text-sm">{message}</p>
          </div>
        )}

        {state === "done" && (
          <div className="space-y-1">
            <div className="text-3xl">✅</div>
            <p className="font-bold text-green-700 text-sm">{message}</p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setState("idle"); setPreview(null); }}
              className="text-xs text-gray-400 hover:underline mt-1"
            >
              Upload a different screenshot
            </button>
          </div>
        )}

        {state === "error" && (
          <div className="space-y-1">
            <div className="text-3xl">⚠️</div>
            <p className="font-bold text-red-600 text-sm">{message}</p>
            <p className="text-xs text-gray-400">Click to try again</p>
          </div>
        )}
      </div>
    </div>
  );
}
