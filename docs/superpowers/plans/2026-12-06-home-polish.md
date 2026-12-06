# Home polish: reel, proof carousel, full menu (2026-12-06)

Owner's request, 2026-12-06. Branch `feat/home-polish`. One stage at a
time; stop for review after each (CLAUDE.md).

## Stage 1: Recent work reel (Home)

- [x] Stop the drift. The reel becomes a still row of cards you swipe,
      scroll with a trackpad, or step through with buttons. No loop, no
      duplicate track.
- [x] A slight divot on the left and right edges of the reel, each holding
      a round arrow button that moves one card. A button dims when there's
      nothing further that way.
- [x] Cards snap into place; keyboard focus scrolls a card into view.
- [x] Case order: Coastal Construction Services, CTL Pro, Darren Aucoin's
      Plumbing, Matt Guidry (`order` in content/work/\*.mdx). Work page and
      Home follow it.
- [x] PLAN §5 Home 2 and VISUAL_GUIDE's reel row describe the new reel.

## Stage 2: Live client numbers (Home)

- [x] Under `md`, the proof cards become a swipeable carousel, one card in
      view with the next peeking, with dots so
      it reads as more than one. `md` and up keep the grid.
- [x] Score rings still animate when a card scrolls into view.
- [x] Same as the reel on phones: loops both ways, white buttons in side
      notches. Rings sit at the same height in every card (subgrid rows).

## Stage 3: Full menu, desktop and mobile

- [x] Desktop: a round menu button in the header's corner opens the full
      menu (the centre link pill stays for quick links). Owner's follow-up:
      on desktop it's out of the bar, fixed in the screen's top right
      corner; the bar keeps clear of it.
- [x] MobileMenu became SiteMenu, one menu for both: main pages (Work,
      Services, Pricing, About), then groups from `menuGroups()` in
      lib/nav.ts (Services, Trades, Service areas, Learn; live links only),
      then the CTA and contact rows. Phones: groups open one at a time.
      Desktop: a wide sheet with every group shown in two columns.
- [x] Same keyboard behaviour as before (native dialog, Escape, focus return).
- [x] A closing animation (owner, 2026-12-06): rows fade, sheet lifts back
      toward the button, blur clears, 260ms; Escape animates too.
