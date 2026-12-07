import { siteConfig } from "@/config/site";
import { Marquee } from "@/components/ui/marquee";

export function AnnouncementBar() {
  return (
    <div className="bg-ink py-2.5 text-[0.65rem] font-semibold tracking-[0.22em] text-paper uppercase">
      <Marquee items={siteConfig.announcements} />
    </div>
  );
}
