import { SiteChrome } from "@/components/plinth/site-chrome"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
