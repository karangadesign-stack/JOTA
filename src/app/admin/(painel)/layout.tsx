import { Menu } from "@/components/admin/Menu";
import { exigirAdmin } from "@/lib/sessao";
export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return <div className="painel"><Menu /><main>{children}</main></div>;
}
