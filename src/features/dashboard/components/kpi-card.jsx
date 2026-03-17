import { motion } from "framer-motion";

import { Card, CardContent } from "@/components/ui/card";

export function KpiCard({ title, value, detail, icon: Icon, tone = "indigo" }) {
  const toneClasses = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-700"
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="h-full">
        <CardContent className="flex h-full flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
            </div>
            <div className={`rounded-2xl p-3 ${toneClasses[tone]}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-5 text-sm text-slate-500">{detail}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
