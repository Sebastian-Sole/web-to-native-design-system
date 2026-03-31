import { Sidebar } from "@/components/sidebar";
import { RightSidebar } from "@/components/right-sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1280px]">
      <Sidebar />
      <main className="flex min-w-0 flex-1 border-x border-border">
        {children}
      </main>
      <RightSidebar />
    </div>
  );
}
