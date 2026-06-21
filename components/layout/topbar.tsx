import { HelpCircle, Bell, Settings, Search } from "lucide-react";

export function Topbar() {
  return (
    <header className="h-16 shrink-0 flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#1F2937] px-6 bg-primary z-10 w-full">
      <div className="flex flex-1 items-center gap-4">
         <div className="relative w-full max-w-sm hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
            <input 
              type="text" 
              placeholder="Pesquisar em tudo..." 
              className="w-full pl-9 pr-4 py-2 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg border border-[#E5E7EB] dark:border-[#1F2937] text-sm focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
            />
         </div>
      </div>
      
      <div className="flex items-center gap-5 shrink-0 text-[#6B7280]">
        <button className="hover:text-primary transition-colors">
          <HelpCircle className="w-5 h-5" />
        </button>
        <button className="hover:text-primary transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full block"></span>
        </button>
        <button className="hover:text-primary transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#1F2937] ml-2">
           <img src="https://ui-avatars.com/api/?name=Usuario&background=F3E8FF&color=7F56D9" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
}
