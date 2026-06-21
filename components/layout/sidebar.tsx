"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Building, GraduationCap, FileText, Folder } from "lucide-react";

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { name: "Agenda", href: "/agenda", icon: Calendar },
    { name: "Instituições", href: "/instituicoes", icon: Building },
    { name: "Aulas", href: "/aulas", icon: GraduationCap },
    { name: "Planejamento", href: "/planejamento", icon: FileText },
    { name: "Arquivos", href: "/arquivos", icon: Folder },
  ];

  return (
    <aside 
      className={`relative z-20 flex flex-col h-full bg-primary border-r border-[#E5E7EB] dark:border-[#1F2937] transition-all duration-300 ease-in-out ${isExpanded ? 'w-64' : 'w-20'}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex h-16 shrink-0 items-center justify-center border-b border-[#E5E7EB] dark:border-[#1F2937] px-6">
        <div className="bg-brand w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
          <BookOpen className="text-white w-5 h-5" />
        </div>
        <span className={`ml-3 font-semibold text-primary transition-opacity duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
          Caderno Online
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg group transition-colors ${
                isActive 
                  ? "bg-secondary text-brand font-medium" 
                  : "text-secondary hover:bg-secondary_hover hover:text-primary"
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-brand' : ''}`} />
              <span className={`transition-opacity duration-300 whitespace-nowrap ${
                isExpanded ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
              }`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

function BookOpen(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  );
}
