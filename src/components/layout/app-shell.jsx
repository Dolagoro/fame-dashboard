import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export function AppShell({ children, searchValue, onSearchChange, onRefresh, isRefreshing }) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
          />
          <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
