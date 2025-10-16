import React from "react";

function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export default function LayoutSkeleton() {
  return (
    <div className="min-h-screen flex w-full">
      {/* Sidebar placeholder */}
      <div className="hidden md:block w-64 border-r p-4 space-y-4">
        <Block className="h-8 w-40" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Block key={i} className="h-9 w-full" />
        ))}
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col w-full">
        {/* Navbar placeholder */}
        <div className="border-b p-4">
          <div className="flex items-center justify-between">
            <Block className="h-6 w-40" />
            <div className="flex items-center gap-3">
              <Block className="h-9 w-28" />
              <Block className="h-10 w-10 rounded-full" />
            </div>
          </div>
        </div>
        {/* Page content placeholder */}
        <main className="flex-1 p-4 md:p-6">
          <div className="space-y-4">
            <Block className="h-8 w-60" />
            <div className="grid gap-4 md:grid-cols-2">
              <Block className="h-32" />
              <Block className="h-32" />
            </div>
            <Block className="h-64" />
          </div>
        </main>
      </div>
    </div>
  );
}
