"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ContactLinks, MenuGroup, NavLink } from "@/lib/nav";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";

/**
 * ════════════════════════════════════════════════════════════════════
 *  SITE MENU (PLAN §4.5): a round menu button → a glass sheet with
 *  every page, on every screen size (owner's request, 2026-12-06: the
 *  desktop gets the menu button too, and the menu is organised).
 *
 *  A floating squircle of frosted glass (the same glass as the panes),
 *  with the page blurred behind it. It drops in from the top right, then
 *  its rows cascade in. Inside, in order:
 *    1. The main pages (Work, Services, Pricing, About): large numbered
 *       rows with round arrows.
 *    2. The groups from lib/nav.ts menuGroups(): Services, Trades,
 *       Service areas, Learn. On phones and tablets each is a row that
 *       opens its list (one open at a time), so the sheet stays short.
 *       From lg up the sheet is wide and every group shows its list, in
 *       two columns beside the main pages.
 *    3. "Start a Project", then call and email.
 *  A tap outside the sheet closes it.
 *
 *  A native modal <dialog>, which gives the keyboard behaviour PLAN §8
 *  asks for without hand-rolled traps: focus moves into the menu, Tab
 *  stays inside it, the page behind is inert, Escape closes it, and
 *  focus returns to the menu button afterwards.
 *
 *  Also closes on navigation and on a link to the page you're already
 *  on. Page scroll is locked while open.
 * ════════════════════════════════════════════════════════════════════
 */
const ICON_BUTTON =
  "flex size-12 items-center justify-center transition-colors ease-brand active:translate-y-px rounded-control border border-line bg-surface text-text duration-[160ms] hover:bg-raised";

/** The section is lit on its sub-pages too (/services/ on /services/x/). */
const inSection = (href: string, path: string | null) =>
  path === href || (href !== "/" && !!path?.startsWith(href));

export function SiteMenu({
  links,
  groups,
  cta,
  contact,
}: {
  links: NavLink[];
  groups: MenuGroup[];
  cta: { href: string; label: string } | null;
  contact: ContactLinks;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // The one group open on phones and tablets.
  const [shown, setShown] = useState<string | null>(null);
  const id = useId();
  const pathname = usePathname();

  /**
   * Close with the closing animation (app/motion.css, "Site menu"): the
   * rows fade, the sheet lifts back up toward the button and the blur
   * clears, then the dialog really closes. Straight away with reduced
   * motion. A second request while it's closing is ignored.
   */
  const close = () => {
    const d = dialog.current;
    if (!d?.open || d.dataset.closing !== undefined) return;
    const sheet = d.querySelector<HTMLElement>(".menu-sheet");
    if (!sheet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.close();
      return;
    }
    d.dataset.closing = "";
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      sheet.removeEventListener("animationend", onEnd);
      d.close();
    };
    const onEnd = (e: AnimationEvent) => e.target === sheet && finish();
    sheet.addEventListener("animationend", onEnd);
    // In case the animation never runs (a hidden tab, say).
    window.setTimeout(finish, 400);
  };

  // Close after a client-side navigation. The new page is already there,
  // so no animation.
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  // Lock page scroll while open.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = open ? "hidden" : "";
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  // A link to the page you're on doesn't navigate, so close here.
  const onLink = (href: string) => pathname === href && close();

  // Cascade order: main rows, groups, CTA, contact.
  let step = 0;
  const cascade = () => ({ "--i": step++ }) as CSSProperties;

  return (
    <>
      <button
        type="button"
        ref={button}
        data-menu-button
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          // Open on the group of the page you're on, if it's in one.
          setShown(groups.find((g) => g.links.some((l) => l.href === pathname))?.id ?? null);
          dialog.current?.showModal();
          setOpen(true);
        }}
        className={ICON_BUTTON}
      >
        <span className="sr-only">Open menu</span>
        <svg
          aria-hidden
          focusable="false"
          viewBox="0 0 20 14"
          className="h-3.5 w-5"
          fill="currentColor"
        >
          <rect width="20" height="2" />
          <rect y="6" width="14" height="2" />
          <rect y="12" width="20" height="2" />
        </svg>
      </button>

      <noscript>
        <a
          href="#site-footer"
          className="flex h-12 items-center rounded-control border border-line bg-surface px-4 font-body text-room-small no-underline text-text"
        >
          Menu
        </a>
      </noscript>

      <dialog
        ref={dialog}
        id={id}
        aria-label="Menu"
        // Escape: animate out rather than vanish.
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          delete dialog.current?.dataset.closing;
          setOpen(false);
          // Back to the menu button, however the menu was opened.
          button.current?.focus();
        }}
        // A tap on the blurred page around the sheet closes the menu.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="menu-dialog fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent p-0 text-text backdrop:bg-transparent open:block"
      >
        <div className="menu-sheet mx-3 my-3 flex flex-col gap-6 rounded-panel border border-text/[0.12] p-5 sm:ml-auto sm:mr-6 sm:mt-4 sm:max-w-[440px] lg:mr-3 lg:mt-2 lg:max-w-[920px] lg:gap-8 lg:p-8">
          {/* Same height as the header row, so the close button lands
              where the menu button was. */}
          <div className="flex items-center justify-between gap-6">
            <Logo className="whitespace-nowrap" />
            <button type="button" onClick={close} className={ICON_BUTTON}>
              <span className="sr-only">Close menu</span>
              <svg
                aria-hidden
                focusable="false"
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M2 2 14 14 M14 2 2 14" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12">
            {links.length > 0 && (
              <nav aria-label="Main">
                <ul className="flex flex-col">
                  {links.map((l, i) => (
                    <li key={l.href} className="menu-item border-t border-line" style={cascade()}>
                      <MainLink
                        href={l.href}
                        current={pathname}
                        index={i}
                        onClick={() => onLink(l.href)}
                      >
                        {l.label}
                      </MainLink>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {groups.length > 0 && (
              <nav aria-label="More pages">
                <ul className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-8">
                  {groups.map((g) => (
                    <li
                      key={g.id}
                      className="menu-item border-t border-line lg:pt-4"
                      style={cascade()}
                    >
                      <Group
                        group={g}
                        id={`${id}-${g.id}`}
                        current={pathname}
                        open={shown === g.id}
                        onToggle={() => setShown(shown === g.id ? null : g.id)}
                        onLink={onLink}
                      />
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          {(cta || contact.phone || contact.email) && (
            <div className="flex flex-col gap-2 lg:grid lg:grid-cols-3 lg:items-center lg:gap-3 lg:border-t lg:border-line lg:pt-6">
              {cta && (
                <div className="menu-item mb-4 lg:mb-0" style={cascade()}>
                  <Button href={cta.href} block onClick={close}>
                    {cta.label}
                  </Button>
                </div>
              )}
              {contact.phone && (
                <div className="menu-item" style={cascade()}>
                  <ContactRow href={contact.phone.href} label="Call" value={contact.phone.display}>
                    <path d="M3.5 1.8h2.2l1.1 3-1.5 1a8.5 8.5 0 0 0 4.9 4.9l1-1.5 3 1.1v2.2a1.5 1.5 0 0 1-1.6 1.5A12.4 12.4 0 0 1 2 3.4a1.5 1.5 0 0 1 1.5-1.6Z" />
                  </ContactRow>
                </div>
              )}
              {contact.email && (
                <div className="menu-item" style={cascade()}>
                  <ContactRow href={contact.email.href} label="Email" value={contact.email.display}>
                    <rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.6" />
                    <path d="m2.4 4 5.6 4.6L13.6 4" />
                  </ContactRow>
                </div>
              )}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

function MainLink({
  href,
  current,
  index,
  onClick,
  children,
}: {
  href: string;
  current: string | null;
  index: number;
  onClick: () => void;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={current === href ? "page" : undefined}
      onClick={onClick}
      data-section={inSection(href, current) ? "" : undefined}
      className="group flex min-h-[64px] items-center gap-4 py-2 font-body text-text no-underline lg:min-h-[72px]"
    >
      <span className="w-6 font-body text-room-caption text-muted group-data-[section]:text-amber">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="flex-1 text-[1.75rem] font-medium leading-tight tracking-[-0.01em] lg:text-[2rem]">
        {children}
      </span>
      <span className="arrow-circle size-10 group-data-[section]:border-amber group-data-[section]:bg-amber group-data-[section]:text-on-amber">
        <Arrow className="size-3.5" />
      </span>
    </Link>
  );
}

/**
 * One group. Below lg: a row that opens and closes its list. From lg:
 * a small heading over a list that's always shown.
 */
function Group({
  group,
  id,
  current,
  open,
  onToggle,
  onLink,
}: {
  group: MenuGroup;
  id: string;
  current: string | null;
  open: boolean;
  onToggle: () => void;
  onLink: (href: string) => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-[56px] w-full items-center justify-between gap-4 py-2 text-left font-body text-room-step font-medium text-text lg:hidden"
      >
        <span>{group.label}</span>
        <span className="flex items-center gap-3">
          <span className="text-room-caption font-normal tabular-nums text-muted">
            {group.links.length}
          </span>
          <svg
            aria-hidden
            focusable="false"
            viewBox="0 0 16 16"
            className={`size-4 transition-transform duration-[220ms] ease-brand ${open ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3.5 6 4.5 4.5L12.5 6" />
          </svg>
        </span>
      </button>
      <p className="pb-2 font-body text-room-caption text-muted max-lg:hidden">{group.label}</p>
      <ul
        id={id}
        className={`flex flex-col pb-3 max-lg:ml-1 max-lg:border-l max-lg:border-line max-lg:pl-4 lg:pb-0 ${open ? "" : "max-lg:hidden"}`}
      >
        {group.links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={current === l.href ? "page" : undefined}
              onClick={() => onLink(l.href)}
              className="group flex min-h-touch items-center justify-between gap-3 py-1 font-body text-room-body text-muted no-underline transition-colors duration-[160ms] hover:text-text aria-[current=page]:text-amber lg:min-h-[36px]"
            >
              <span>{l.label}</span>
              <Arrow className="size-3 shrink-0 opacity-0 transition-opacity duration-[160ms] group-hover:opacity-100 group-focus-visible:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function ContactRow({
  href,
  label,
  value,
  children,
}: {
  href: string;
  label: string;
  value: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="flex min-h-[56px] items-center gap-3 rounded-field border border-line px-4 py-2 font-body text-room-small text-text no-underline transition-colors duration-[160ms] hover:border-text"
    >
      <svg
        aria-hidden
        focusable="false"
        viewBox="0 0 16 16"
        className="size-4 shrink-0 text-amber"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
      >
        {children}
      </svg>
      <span className="flex min-w-0 flex-col">
        <span className="text-room-caption text-muted">{label}</span>
        <span className="truncate">{value}</span>
      </span>
    </a>
  );
}
