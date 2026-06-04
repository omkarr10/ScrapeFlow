import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import DashboardNavbar from "@/modules/dashboard/ui/components/dashboard-navbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import DashboardSidebar from "@/modules/dashboard/ui/components/dashboard-sidebar";

interface Props {
  children: React.ReactNode;
}

const Layout = async ({ children }: Props) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden">
        <DashboardSidebar />
        <div className="flex flex-col flex-1 min-w-0 bg-accent">
          <DashboardNavbar />
          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar min-w-0 flex flex-col">
            <div className="p-4 sm:p-8 py-4 text-accent-foreground flex-1 min-w-0 flex flex-col">
              {children}
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
