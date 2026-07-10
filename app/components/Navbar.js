"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "📊 Dashboard" },
    { href: "/jobs", label: "💼 Jobs" },
  ];

  return (
    <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">
      <div>
        <h1 className="text-xl font-bold text-gray-800">🚀 Job Tracker</h1>
        <p className="text-gray-500 text-xs">Sweden Job Search</p>
      </div>
      <div className="flex gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${
                pathname === link.href
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
