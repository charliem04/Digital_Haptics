import Link from "next/link";
import { site } from "@/site.config";
import { cn } from "@/lib/cn";
import { BrandMark } from "./BrandMark";

/** The round badge in amber and the name in Chakra Petch 700. Links home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-h-touch items-center gap-2.5 font-logo text-room-logo text-text no-underline",
        className
      )}
    >
      <BrandMark className="logo-badge size-5 text-amber" />
      {/* Its own span, so the shrunk header can fold the name away. */}
      <span className="logo-name">{site.name}</span>
    </Link>
  );
}
