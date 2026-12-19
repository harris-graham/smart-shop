import Link from "next/link";
import type { ReactNode } from "react";
import { requirePageUser } from "@/modules/auth";
import { AccountDialog } from "@/modules/employees/client";
import { LogoutButton } from "@/modules/shop/client";
import { messages } from "@/shared/i18n/fr";

const employeeLinks = [
  { href: "/shop", label: messages.nav.shop },
  { href: "/products", label: messages.nav.products },
  { href: "/customers", label: messages.nav.customers },
];

const adminLinks = [
  { href: "/employees", label: messages.nav.employees },
  { href: "/sales", label: messages.nav.sales },
];

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requirePageUser();
  const links = user.role === "admin" ? [...employeeLinks, ...adminLinks] : employeeLinks;

  return (
    <>
      <header className="print:hidden sticky top-0 z-10 bg-slate-900 text-white shadow">
        <nav className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/shop" className="mr-4 font-bold tracking-wide">
            {messages.app.name}
          </Link>
          <ul className="flex flex-wrap gap-4 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-slate-200 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-300">{user.name}</span>
            <AccountDialog username={user.username} />
            <LogoutButton />
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-screen-2xl p-4">{children}</main>
    </>
  );
}
