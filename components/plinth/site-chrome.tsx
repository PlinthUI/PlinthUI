import { CommandPalette } from "@/components/plinth/command-palette"
import { CompareTray } from "@/components/plinth/compare-tray"
import { EntriesProvider } from "@/components/plinth/entries-provider"
import { SiteFooter } from "@/components/plinth/site-footer"
import { SiteHeader } from "@/components/plinth/site-header"
import { Toaster } from "@/components/ui/sonner"
import { repository } from "@/lib/repository"

/** Header, footer, palette and tray around a page. Preview frames render without it. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const entries = await repository.list()
  return (
    <EntriesProvider entries={entries}>
      <a href="#main" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <CommandPalette />
      <CompareTray />
      <Toaster position="bottom-right" />
    </EntriesProvider>
  )
}
