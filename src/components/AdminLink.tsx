import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { getAdminStatus } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";

export function AdminLink() {
  const { data } = useQuery({ queryKey: ["admin-status"], queryFn: () => getAdminStatus(), staleTime: 0, retry: false });
  if (data !== true) return null;
  return <Button asChild variant="outline" className="mb-6 w-full"><Link to="/administracao"><ShieldCheck />Administração</Link></Button>;
}
