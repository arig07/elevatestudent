"use client";

import { useState, useRef, useEffect } from "react";

interface TextMessage { role: "user" | "assistant"; content: string; }
interface Assignment { id: string; title: string; course: { name: string }; }

interface Props {
  assignments: Assignment[];
  open: boolean;
  setOpen: (open: boolean) => void;
  selectedAssignmentId?: string | null;
  setSelectedAssignmentId?: (id: string | null) => void;
}

export default function TutorPanel({ assignments, open, setOpen, selectedAssignmentId, setSelectedAssignmentId }: Props) {
  const [internalSelectedId, setInternalSelectedId] = useState(assignments[0]?.id ?? "");
  const [messages, setMessages] = useState<TextMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ base64: string; mediaType: string; previewUrl: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Sync when parent opens with a specific assignment
  useEffect(() => {
    if (selectedAssignmentId && selectedAssignmentId !== internalSelectedId) {
      setInternalSelectedId(selectedAssignmentId);
      setMessages([]);
      setPendingImage(null);
    }
  }, [selectedAssignmentId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedId = internalSelectedId;
  const selectedAssignment = assignments.find((a) => a.id === selectedId);

  function handleSelectChange(id: string) {
    setInternalSelectedId(id);
    setSelectedAssignmentId?.(id);
    setMessages([]);
    setPendingImage(null);
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const base64 = dataUrl.split(",")[1];
      setPendingImage({ base64, mediaType: file.type, previewUrl: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if ((!input.trim() && !pendingImage) || !selectedId) return;

    const displayText = input || (pendingImage ? "📷 [Image uploaded]" : "");
    const userMsg: TextMessage = { role: "user", content: displayText };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    const imageToSend = pendingImage;
    setPendingImage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId: selectedId,
          message: input || "Please look at this image and help me understand what I need to work on.",
          history: messages,
          image: imageToSend ? { base64: imageToSend.base64, mediaType: imageToSend.mediaType } : undefined,
        }),
      });
      const data = await res.json();
      setMessages([...newHistory, { role: "assistant", content: data.reply }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 bg-purple-600 text-white rounded-2xl w-14 h-14 flex items-center justify-center shadow-xl shadow-purple-300 hover:bg-purple-700 transition-all z-40 text-2xl hover:scale-105"
        title="AI Tutor"
      >
        {open ? "✕" : "🎓"}
      </button>

      {/* Backdrop */}
      {open && <div className="fixed inset-0 bg-black/10 z-20" onClick={() => setOpen(false)} />}

      {/* Side panel */}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-2xl z-30 flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>

        {/* Header */}
        <div className="bg-purple-600 text-white px-5 py-5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🎓</div>
              <div>
                <h2 className="font-extrabold text-base">AI Tutor</h2>
                <p className="text-purple-200 text-xs">Guides your thinking — upload images too</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-purple-200 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">✕</button>
          </div>
        </div>

        {/* Assignment selector */}
        <div className="px-4 py-3 border-b border-gray-100 bg-purple-50 flex-shrink-0">
          <label className="block text-xs font-bold text-purple-700 mb-1.5 uppercase tracking-wide">Working on</label>
          <select
            value={selectedId}
            onChange={(e) => handleSelectChange(e.target.value)}
            className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
          >
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>{a.title} — {a.course.name}</option>
            ))}
          </select>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F5F3FF]">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 text-sm mt-10 space-y-3">
              <div className="text-4xl">🎓</div>
              <p className="font-semibold text-gray-600">{selectedAssignment?.title}</p>
              <p className="text-xs leading-relaxed max-w-[220px] mx-auto">
                Ask a question or upload a photo of your work — I&apos;ll help you think it through.
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === "user"
                  ? "bg-purple-600 text-white rounded-br-sm"
                  : "bg-white text-gray-800 rounded-bl-sm border border-purple-100"
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-gray-400 border border-purple-100 shadow-sm">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Pending image preview */}
        {pendingImage && (
          <div className="px-4 py-2 border-t border-purple-100 bg-purple-50 flex-shrink-0 flex items-center gap-3">
            <img src={pendingImage.previewUrl} alt="Upload preview" className="w-12 h-12 object-cover rounded-lg border border-purple-200" />
            <div className="flex-1 text-xs text-purple-700 font-semibold">Image ready to send</div>
            <button onClick={() => setPendingImage(null)} className="text-gray-400 hover:text-red-400 font-bold text-lg">×</button>
          </div>
        )}

        {/* Input */}
        <form onSubmit={sendMessage} className="px-4 py-4 border-t border-gray-100 bg-white flex-shrink-0">
          <div className="flex gap-2 items-end">
            <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={handleImageSelect} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl border border-purple-200 text-purple-500 hover:bg-purple-50 transition-colors text-lg"
              title="Upload image"
            >
              📷
            </button>
            <input
              type="text"
              placeholder={pendingImage ? "Add a message (optional)…" : "Ask a question..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 border border-purple-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || (!input.trim() && !pendingImage)}
              className="flex-shrink-0 bg-purple-600 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-md shadow-purple-200"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
