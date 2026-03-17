import { AlertTriangle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function EmptyState({ title, description, className, icon: Icon = AlertTriangle }) {
  return (
    <Card className={className}>
      <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
        <p className="max-w-xl text-sm leading-6 text-slate-500">{description}</p>
      </CardContent>
    </Card>
  );
}

export function EmptyBlock({ title, description, className, icon: Icon = AlertTriangle }) {
  return (
    <div
      className={cn(
        "flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-10 text-center",
        className
      )}
    >
      <div className="rounded-2xl bg-white p-4 text-slate-500 shadow-sm ring-1 ring-slate-200">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold tracking-tight text-slate-900">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}
