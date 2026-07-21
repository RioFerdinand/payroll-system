import SidebarEmployee from "./sidebarEmployee/sidebar"; 

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <SidebarEmployee />

      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}