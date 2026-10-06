"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Contact } from "@/lib/types";
import { Pause, Play } from "lucide-react";

interface LogEntry {
  type: string;
  message: string;
  contact?: Contact;
}

interface BulkSendProgressProps {
  onComplete?: () => void;
}

export function BulkSendProgress({ onComplete }: BulkSendProgressProps) {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const startBulkSend = async () => {
    setRunning(true);
    setLogs([]);
    setProgress(0);
    abortRef.current = new AbortController();

    try {
      const response = await fetch("/api/send-bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delayMs: 2000 }),
        signal: abortRef.current.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to start bulk send");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "start") {
            setTotal(data.total);
            setLogs((prev) => [
              ...prev,
              { type: "info", message: `Starting bulk send to ${data.total} contacts...` },
            ]);
          } else if (data.type === "sent") {
            setProgress((p) => p + 1);
            setLogs((prev) => [
              ...prev,
              {
                type: "sent",
                message: `✓ Sent to ${data.contact.name} (${data.contact.email})`,
                contact: data.contact,
              },
            ]);
          } else if (data.type === "failed") {
            setProgress((p) => p + 1);
            setLogs((prev) => [
              ...prev,
              {
                type: "failed",
                message: `✗ Failed: ${data.contact.name} — ${data.error}`,
                contact: data.contact,
              },
            ]);
          } else if (data.type === "done") {
            setLogs((prev) => [
              ...prev,
              { type: "done", message: `Bulk send complete. Processed ${data.total} contacts.` },
            ]);
            onComplete?.();
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setLogs((prev) => [
          ...prev,
          { type: "failed", message: `Error: ${(err as Error).message}` },
        ]);
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const stopBulkSend = () => {
    abortRef.current?.abort();
    setRunning(false);
    setLogs((prev) => [...prev, { type: "info", message: "Bulk send stopped." }]);
  };

  const percent = total > 0 ? Math.round((progress / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {running ? (
          <Button variant="outline" onClick={stopBulkSend}>
            <Pause className="h-4 w-4" /> Pause
          </Button>
        ) : (
          <Button onClick={startBulkSend}>
            <Play className="h-4 w-4" /> Start Bulk Send
          </Button>
        )}
        {total > 0 && (
          <span className="text-sm text-muted-foreground">
            {progress} / {total} processed ({percent}%)
          </span>
        )}
      </div>

      {total > 0 && (
        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      <div className="h-48 overflow-y-auto rounded-lg border bg-zinc-950 p-3 font-mono text-xs">
        {logs.length === 0 ? (
          <p className="text-zinc-500 italic">No activity yet. Click Start to begin.</p>
        ) : (
          logs.map((log, i) => (
            <div
              key={i}
              className={
                log.type === "sent"
                  ? "text-emerald-400"
                  : log.type === "failed"
                    ? "text-red-400"
                    : log.type === "done"
                      ? "text-blue-400 font-bold"
                      : "text-zinc-400"
              }
            >
              {log.message}
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
