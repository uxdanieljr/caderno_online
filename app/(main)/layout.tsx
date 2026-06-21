import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-primary overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 w-full relative">
        <Topbar />
        <main className="flex-1 overflow-y-auto w-full bg-secondary">
          {children}
        </main>
      </div>
    </div>
  );
}
