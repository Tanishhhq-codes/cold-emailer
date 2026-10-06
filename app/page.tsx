"use client";

import { useCallback, useEffect, useState } from "react";
import { StatsCard } from "@/components/StatsCard";
import { BulkSendProgress } from "@/components/BulkSendProgress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContactStats } from "@/lib/types";
import { CheckCircle, Clock, Mail, Users, XCircle } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<ContactStats>({
    total: 0,
    pending: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
  });

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/contacts");
    const data = await res.json();
    setStats(data.stats);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const progressPercent =
    stats.total > 0 ? Math.round((stats.sent / stats.total) * 100) : 0;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track outreach progress across {stats.total} HR contacts
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard label="Total" value={stats.total} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
        <StatsCard
          label="Sent"
          value={stats.sent}
          accent="green"
          icon={<Mail className="h-4 w-4 text-emerald-500" />}
        />
        <StatsCard
          label="Failed"
          value={stats.failed}
          accent="red"
          icon={<XCircle className="h-4 w-4 text-red-500" />}
        />
        <StatsCard
          label="Skipped"
          value={stats.skipped}
          accent="zinc"
          icon={<CheckCircle className="h-4 w-4 text-zinc-400" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Progress</CardTitle>
          <CardDescription>
            {stats.sent} / {stats.total} sent ({progressPercent}%) · {stats.pending} pending
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-3 w-full rounded-full bg-secondary overflow-hidden mb-2">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Bulk send uses a 2-second delay between emails (~12 min for all {stats.pending} pending)
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Bulk Send</CardTitle>
          <CardDescription>
            Send to all pending contacts with live progress via SSE
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BulkSendProgress onComplete={fetchStats} />
        </CardContent>
      </Card>
    </div>
  );
}
