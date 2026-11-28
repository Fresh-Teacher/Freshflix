import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { NavigationDrawer } from "./NavigationDrawer";
import wordmark from "@/assets/freshflix-wordmark.png.asset.json";

export function Navbar() {
  return (
    <header className="glass-bar fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto flex h-16 items-center justify-between px-5 sm:px-10">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <NavigationDrawer />
          <Link to="/" aria-label="FRESHFLIX home" className="flex min-w-0 items-center"><img src={wordmark.url} alt="FRESHFLIX" width={715} height={167} className="h-8 w-auto sm:h-10" /></Link>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Link to="/search" search={{ q: "" }} aria-label="Search" className="nav-pill" activeProps={{ className: "nav-pill-active" }}><Search className="h-4 w-4" /><span className="hidden sm:inline">Search</span></Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
