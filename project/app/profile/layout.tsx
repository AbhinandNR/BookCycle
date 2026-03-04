import Link from "next/link";
import { cn } from "@/lib/utils";

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden md:flex flex-col w-56 p-6 bg-white border-r border-gray-200">
        <nav className="flex flex-col gap-4">
          <Link href="/profile" className={cn("font-medium text-lg px-2 py-2 rounded hover:bg-primary/10 transition", "text-primary")}>Profile Home</Link>
          <Link href="/profile/orders" className={cn("font-medium text-lg px-2 py-2 rounded hover:bg-primary/10 transition", "text-muted-foreground")}>Your Orders</Link>
          <Link href="/profile/wallet" className={cn("font-medium text-lg px-2 py-2 rounded hover:bg-primary/10 transition", "text-muted-foreground")}>Wallet</Link>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
