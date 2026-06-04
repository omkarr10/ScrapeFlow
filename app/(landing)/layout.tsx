import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

interface Props {
  children: React.ReactNode;
}

const Layout = async ({ children }: Props) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/home");
  }

  return (
    <div className="p-4 sm:p-8 py-4 text-accent-foreground flex-1 min-w-0 flex flex-col">
      {children}
    </div>
  );
};

export default Layout;
