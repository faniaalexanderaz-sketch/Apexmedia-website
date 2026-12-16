"use client";

import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { DeviceMonitor, DeviceTablet } from "@/components/ui/Devices";
import { deviceEntrance, playWhenSeen } from "@/lib/inView";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import { Button } from "@/components/ui/Button";
import { ExternalIcon } from "@/components/ui/Icons";
import { categories, portfolio } from "@/data/portfolio";

const groups = categories
  .map((cat) => ({
    cat,
    items: portfolio.filter((p) => p.category === cat.id),
  }))
  .filter((g) => g.items.length > 0);
import {
  deferSetup,
  gsap,
  useGSAP,
  SplitText,
  MEDIA,
  EASE,
  enterAt,
} from "@/lib/gsap";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-row
      className="relative grid grid-cols-[96px_1fr] gap-4 py-4 sm:grid-cols-[150px_1fr]"
    >
      <dt className="label-mono pt-1 text-ink/60">{label}</dt>
      <dd className="min-w-0 text-[16px] leading-snug [overflow-wrap:anywhere]">
        {children}
      </dd>
      <span
        data-line
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-ink/10"
      />
    </div>
  );
}

export function PortfolioCases({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  const CatHeading = Heading === "h1" ? "h2" : "h3";
  const ItemHeading = Heading === "h1" ? "h3" : "h4";
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) =>
      deferSetup(
        contextSafe,
        () => {
          const root = ref.current;
          if (!root) return;
          const cases = gsap.utils.toArray<HTMLElement>("[data-case]", root);
          const mm = gsap.matchMedia();

          mm.add([MEDIA.desktop, MEDIA.mobile], () => {
            const splits: SplitText[] = [];
            const cleanups: (() => void)[] = [];
            gsap.from("[data-work-head] > *", {
              opacity: 0,
              y: 16,
              duration: 0.7,
              stagger: 0.08,
              scrollTrigger: enterAt(root),
            });

            cases.forEach((c) => {
              const viewport = c.querySelector<HTMLElement>(
                "[data-browser-viewport]",
              );
              const fullImg =
                c.querySelector<HTMLImageElement>("[data-full-img]");
              const phone = c.querySelector<HTMLElement>("[data-phone-frame]");
              const name = c.querySelector<HTMLElement>("[data-case-name]");
              const rows = gsap.utils.toArray<HTMLElement>("[data-row]", c);
              const lines = gsap.utils.toArray<HTMLElement>("[data-line]", c);
              if (!viewport || !phone || !name) return;

              // 1. Monitor (o tablet) e telefono salgono, si raddrizzano e gli schermi si accendono
              const media = c.querySelector<HTMLElement>("[data-case-media]");
              if (media)
                cleanups.push(
                  playWhenSeen(deviceEntrance(media), media, {
                    part: 0.4,
                    screen: 0.35,
                  }),
                );

              // 2. Dentro la cornice scorre la pagina intera del cliente (scrub, anche su touch)
              if (fullImg) {
                // Tailwind rende [hidden] !important: va tolto l’attributo, non basta display
                fullImg.removeAttribute("hidden");
                // Altezza dalle misure note dell’immagine: la corsa è giusta anche prima che finisca di caricare
                const ratio =
                  Number(fullImg.getAttribute("height")) /
                  Number(fullImg.getAttribute("width") || 1);
                gsap.fromTo(
                  fullImg,
                  { y: 0 },
                  {
                    y: () =>
                      -Math.max(
                        0,
                        viewport.offsetWidth * ratio - viewport.offsetHeight,
                      ),
                    ease: EASE.scrub,
                    force3D: true,
                    scrollTrigger: {
                      trigger: c,
                      start: "top 85%",
                      end: "bottom 15%",
                      scrub: 1,
                      invalidateOnRefresh: true,
                    },
                  },
                );
              }

              // 3. Il telefono sale con un leggero ritardo (parallasse)
              gsap.fromTo(
                phone,
                { yPercent: 10 },
                {
                  yPercent: -10,
                  ease: EASE.scrub,
                  scrollTrigger: {
                    trigger: c,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );

              // 4. Scheda tecnica: righe una dopo l’altra, linee che si disegnano
              const sheet = gsap.timeline({
                scrollTrigger: enterAt(
                  c.querySelector("[data-sheet]") ?? c,
                  "top 85%",
                ),
              });
              sheet.from(
                lines,
                {
                  scaleX: 0,
                  transformOrigin: "left center",
                  duration: 0.7,
                  ease: EASE.enter,
                  stagger: 0.12,
                },
                0,
              );
              sheet.from(
                rows,
                {
                  opacity: 0,
                  y: 10,
                  duration: 0.6,
                  ease: EASE.enter,
                  stagger: 0.12,
                },
                0.1,
              );

              // 5. Nome del cliente: parole che salgono da una maschera
              splits.push(
                SplitText.create(name, {
                  type: "words",
                  mask: "words",
                  autoSplit: true,
                  onSplit: (self) =>
                    gsap.from(self.words, {
                      yPercent: 100,
                      duration: 0.8,
                      ease: EASE.reveal,
                      stagger: 0.05,
                      scrollTrigger: enterAt(name, "top 88%"),
                    }),
                }),
              );
            });

            gsap.from("[data-work-cta]", {
              opacity: 0,
              y: 12,
              duration: 0.6,
              scrollTrigger: enterAt(
                root.querySelector("[data-work-cta]")!,
                "top 92%",
              ),
            });
            return () => {
              cleanups.forEach((fn) => fn());
              splits.forEach((s) => s.revert());
              root
                .querySelectorAll("[data-full-img]")
                .forEach((img) => img.setAttribute("hidden", ""));
            };
          });
        },
        120,
      ),
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="casi"
      className="py-20 lg:py-28"
      data-section="portfolio"
    >
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionLabel numero="01" testo="Portfolio" />
          </div>
          <div className="lg:col-span-9" data-work-head>
            <Heading className="h-display text-[clamp(2rem,1rem+3.6vw,4.25rem)]">
              Portfolio: siti web, e-commerce e campagne per attività locali.
            </Heading>
            <p className="text-body mt-5 text-ink/75 md:text-lg">
              Progetti realizzati per attività di Alessandria e del Piemonte, in
              settori diversi. Ogni sito lo puoi aprire e provare.
            </p>
          </div>
        </div>

        <nav
          aria-label="Categorie del portfolio"
          className="mt-10 flex flex-wrap gap-2 lg:mt-12"
          data-work-head
        >
          {groups.map(({ cat, items }) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-[14px] transition-colors hover:border-ink hover:bg-ink hover:text-white"
              data-track="click_portfolio_categoria"
              data-track-categoria={cat.label}
            >
              {cat.label}
              <span className="font-mono text-[11px] opacity-60">
                {items.length}
              </span>
            </a>
          ))}
        </nav>

        {groups.map(({ cat, items }) => (
          <section
            key={cat.id}
            id={`cat-${cat.id}`}
            aria-labelledby={`cat-${cat.id}-titolo`}
            className="mt-14 scroll-mt-24 lg:mt-20"
          >
            <div className="flex flex-col gap-2 border-t-2 border-ink pt-5 md:flex-row md:items-baseline md:justify-between md:gap-8">
              <CatHeading
                id={`cat-${cat.id}-titolo`}
                className="h-display text-[clamp(1.6rem,1rem+1.8vw,2.5rem)]"
              >
                {cat.label}
              </CatHeading>
              <p className="text-body text-ink/70 md:max-w-[46ch] md:text-right">
                {cat.intro}
              </p>
            </div>
            <ol>
              {items.map((item, i) => {
                const flip = i % 2 === 1;
                return (
                  <li
                    key={item.slug}
                    id={item.slug}
                    className="scroll-mt-24 border-t border-ink/10 py-10 lg:py-16"
                    data-case={item.slug}
                  >
                    <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                      <div
                        className={`relative lg:col-span-7 ${flip ? "lg:order-2 lg:col-start-6" : "lg:col-start-1"}`}
                        data-case-media
                      >
                        <div
                          className={`relative pb-[26%] lg:pb-[22%] ${flip ? "pr-6 sm:pr-10 lg:pr-0" : "pl-6 sm:pl-10 lg:pl-0"}`}
                        >
                          {/* Si alternano monitor e tablet; il telefono accanto mostra il sito su mobile */}
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                            aria-label={`Apri ${item.domain} in una nuova scheda`}
                            data-track="click_portfolio"
                            data-track-cliente={item.name}
                          >
                            {flip ? (
                              <DeviceTablet
                                shot={item.shots.desktop}
                                fullShot={item.shots.full}
                                alt={`Home page del sito ${item.name} su un tablet`}
                                sizes="(min-width: 1024px) 50vw, 88vw"
                              />
                            ) : (
                              <DeviceMonitor
                                shot={item.shots.desktop}
                                fullShot={item.shots.full}
                                alt={`Home page del sito ${item.name} su un monitor`}
                                sizes="(min-width: 1024px) 55vw, 92vw"
                              />
                            )}
                          </a>
                          <PhoneFrame
                            shot={item.shots.mobile}
                            alt={`Home page del sito ${item.name} su smartphone`}
                            sizes="(min-width: 1024px) 12vw, 24vw"
                            className={`absolute bottom-0 w-[28%] lg:w-[24%] ${flip ? "right-0 lg:-right-8" : "left-0 lg:-left-8"}`}
                          />
                        </div>
                      </div>

                      <div
                        className={`lg:col-span-5 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}
                        data-case-text
                      >
                        <p className="font-mono text-[11px] tracking-label text-blu-deep">
                          {String(i + 1).padStart(2, "0")}/
                          {String(items.length).padStart(2, "0")}
                        </p>
                        <ItemHeading
                          className="h-display mt-3 text-[clamp(2rem,1rem+3vw,3.5rem)]"
                          data-case-name
                        >
                          {item.name}
                        </ItemHeading>
                        <dl className="mt-8 border-t border-ink/10" data-sheet>
                          <Row label="Settore">{item.sector}</Row>
                          <Row label="Cosa abbiamo fatto">{item.work}</Row>
                          <Row label="Sito">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="u-link inline-flex items-center gap-1.5 font-mono text-[14px] text-ink hover:text-viola"
                              data-track="click_portfolio"
                              data-track-cliente={item.name}
                            >
                              {item.domain}
                              <ExternalIcon />
                            </a>
                          </Row>
                        </dl>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        <div className="border-t border-ink/10 pt-8" data-work-cta>
          <Button
            href="/#contatti"
            variant="link"
            className="text-[17px] md:text-lg"
            data-track="click_cta"
            data-track-posizione="portfolio"
          >
            Vuoi un lavoro così per la tua attività? Prenota la call
          </Button>
        </div>
      </Container>
    </section>
  );
}
