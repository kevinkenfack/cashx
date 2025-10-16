import React from "react";

function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
}

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <Block className="h-7 w-48 rounded-md" />
          <Block className="h-4 w-64 rounded-md" />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Block className="h-10 w-full sm:w-44" />
          <Block className="h-10 w-full sm:w-44" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-4 md:grid-cols-2">
          <Block className="h-28" />
          <Block className="h-28" />
          <Block className="h-28" />
          <Block className="h-28" />
        </div>
        <div className="rounded-xl border p-4">
          <Block className="h-6 w-40 mb-4" />
          <Block className="h-8 w-52 mb-2" />
          <Block className="h-4 w-32 mb-4" />
          <Block className="h-16 w-full" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border p-4">
          <Block className="h-6 w-48 mb-4" />
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 gap-3 items-center">
                <Block className="h-4" />
                <Block className="h-4" />
                <Block className="h-4" />
                <Block className="h-4" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border p-4">
          <Block className="h-6 w-52 mb-4" />
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="grid grid-cols-4 gap-3 items-center">
                <Block className="h-4" />
                <Block className="h-4" />
                <Block className="h-4" />
                <Block className="h-4" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border p-4">
          <Block className="h-6 w-48 mb-4" />
          <Block className="h-[220px] w-full" />
        </div>
        <div className="rounded-xl border p-4">
          <Block className="h-6 w-64 mb-4" />
          <Block className="h-[220px] w-full" />
        </div>
      </div>

      <div className="rounded-xl border p-4">
        <div className="flex items-center justify-between mb-4">
          <Block className="h-6 w-44" />
          <Block className="h-9 w-36" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Block className="h-28" />
          <Block className="h-28" />
          <Block className="h-28" />
        </div>
      </div>

      <div className="rounded-xl border p-4">
        <div className="flex items-center justify-between mb-4">
          <Block className="h-6 w-56" />
          <Block className="h-9 w-28" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Block className="h-24" />
          <Block className="h-24" />
          <Block className="h-24" />
        </div>
      </div>
    </div>
  );
}
