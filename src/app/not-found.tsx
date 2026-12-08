import { ButtonLink } from "@/components/ui/button";
import { Ornament } from "@/components/ui/misc";
import { StoreShell } from "@/components/layout/store-shell";

export default function NotFound() {
  return (
    <StoreShell>
      <div className="container-page flex min-h-[70vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <Ornament className="w-48" />
        <p className="eyebrow text-gold">Error 404</p>
        <h1 className="font-display text-6xl font-medium sm:text-7xl">
          Lost in the garden
        </h1>
        <p className="max-w-md text-muted">
          The page you&apos;re looking for has wandered off. Let&apos;s get you
          back on the path.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop">Shop the collection</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Go home
          </ButtonLink>
        </div>
      </div>
    </StoreShell>
  );
}
