import Link from "next/link";
import { Bookmark, Compass, Info, TreePine } from "lucide-react";
import { ThemeToggleWrapper } from "./theme-toggle-wrapper";

const navLinkClass = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-foreground sm:px-2";

export function Navbar({ savedPage = false }: { savedPage?: boolean }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1 px-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-ring sm:gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
            <TreePine className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">APARK</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-0.5 text-xs text-muted-foreground sm:gap-1 sm:text-sm">
          <Link href="/" className={navLinkClass}>
            <Compass aria-hidden="true" className="hidden size-3.5 sm:block" />
            Explore
          </Link>
          <Link href="/saved" aria-current={savedPage ? "page" : undefined} aria-label="Saved Parks" className={navLinkClass}>
            <Bookmark aria-hidden="true" className="hidden size-3.5 sm:block" />
            Saved
          </Link>
          <Link href="/about" className={navLinkClass}>
            <Info aria-hidden="true" className="hidden size-3.5 sm:block" />
            About
          </Link>
          <ThemeToggleWrapper />
        </nav>
      </div>
    </header>
  );
}
