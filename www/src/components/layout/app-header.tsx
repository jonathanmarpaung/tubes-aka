import { Link, useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSystem } from "@/features/system/system-context";

const pageTitles: Record<string, string> = {
  "/overview": "Overview",
  "/dataset": "Dataset",
  "/benchmark": "Benchmark",
  "/results": "Results",
};

export function AppHeader() {
  const location = useLocation();
  const { isConnected } = useSystem();
  const title = pageTitles[location.pathname] ?? "Overview";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/overview">BST Benchmark</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto">
        <Badge variant={isConnected ? "default" : "secondary"} className="font-normal">
          <span className={`mr-1.5 size-1.5 rounded-full ${isConnected ? "bg-primary-foreground" : "bg-muted-foreground"}`} />
          {isConnected ? "Server online" : "Server offline"}
        </Badge>
      </div>
    </header>
  );
}
