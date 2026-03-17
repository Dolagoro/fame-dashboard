import { useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/features/dashboard/components/status-badge";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

function SortIcon({ direction }) {
  if (direction === "asc") {
    return <ArrowUp className="h-4 w-4" />;
  }

  if (direction === "desc") {
    return <ArrowDown className="h-4 w-4" />;
  }

  return <ArrowUpDown className="h-4 w-4 text-slate-400" />;
}

export function RepTable({ reps, onRowClick, sorting, setSorting }) {
  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Rep",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-slate-900">{row.original.name}</p>
            <p className="text-xs text-slate-500">{row.original.attuid}</p>
          </div>
        )
      },
      {
        accessorKey: "certificationStatus",
        header: "Certified Status",
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.certificationStatus}
            tone={row.original.certified ? "success" : "danger"}
          />
        )
      },
      {
        accessorFn: (row) => row.metrics.voiceAttainment,
        id: "voice",
        header: "Voice",
        cell: ({ row }) => formatPercent(row.original.metrics.voiceAttainment)
      },
      {
        accessorFn: (row) => row.metrics.internetAttainment,
        id: "internet",
        header: "Internet",
        cell: ({ row }) => formatPercent(row.original.metrics.internetAttainment)
      },
      {
        accessorFn: (row) => row.metrics.parActualPercent,
        id: "par",
        header: "PAR",
        cell: ({ row }) => formatPercent(row.original.metrics.parActualPercent)
      },
      {
        accessorFn: (row) => row.metrics.nextUpActualPercent,
        id: "nextUp",
        header: "Next Up",
        cell: ({ row }) => formatPercent(row.original.metrics.nextUpActualPercent)
      },
      {
        accessorFn: (row) => row.metrics.directvPostedSales,
        id: "directv",
        header: "DirecTV",
        cell: ({ row }) => formatNumber(row.original.metrics.directvPostedSales)
      },
      {
        accessorFn: (row) => row.payouts.totalEarned,
        id: "earned",
        header: "Earned Payout",
        cell: ({ row }) => formatCurrency(row.original.payouts.totalEarned)
      },
      {
        accessorFn: (row) => row.payouts.totalAtRisk,
        id: "risk",
        header: "Payout At Risk",
        cell: ({ row }) => formatCurrency(row.original.payouts.totalAtRisk)
      },
      {
        accessorFn: (row) => row.overallStatus.label,
        id: "overallStatus",
        header: "Overall Status",
        cell: ({ row }) => (
          <StatusBadge label={row.original.overallStatus.label} tone={row.original.overallStatus.tone} />
        )
      }
    ],
    []
  );

  const table = useReactTable({
    data: reps,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });

  return (
    <Card>
      <CardHeader className="border-b border-slate-200 pb-5">
        <div>
          <CardTitle>Rep Performance Table</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            Manager view across certification, attainment, and payout exposure.
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
          {formatNumber(reps.length)} reps
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0">
            <thead className="sticky top-0 z-10 bg-slate-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500"
                    >
                      {header.isPlaceholder ? null : (
                        <button
                          className="flex items-center gap-2 transition hover:text-slate-900"
                          onClick={header.column.getToggleSortingHandler()}
                          type="button"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <SortIcon direction={header.column.getIsSorted()} />
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="group cursor-pointer transition odd:bg-white even:bg-slate-50/45 hover:bg-indigo-50/60"
                  onClick={() => onRowClick(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="whitespace-nowrap border-b border-slate-100 px-4 py-4 text-sm text-slate-600 group-hover:border-indigo-100"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
