import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { TosderMark } from "@/components/brand/tosder-mark";

export const metadata: Metadata = {
  title: "Photo credits",
  description:
    "TosDer sources its demo photography from Wikimedia Commons. Full credits and licenses.",
};

const credits = [
  {
    file: "Angkor sunrise",
    author: "Reinhard Onasch",
    license: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Angkor_Wat_Sunrise_(209237385).jpeg",
  },
  {
    file: "Angkor dawn",
    author: "David Sim",
    license: "CC BY 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Dawn_at_the_temple_Ankor_Wat_at_sunrise,_Siem_Reap,_Cambodia.jpg",
  },
  {
    file: "Bayon temple",
    author: "Krzysztof Golik",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Bayon_temple_02.jpg",
  },
  {
    file: "Ta Prohm",
    author: "Diego Delso",
    license: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Ta_Phrom,_Angkor,_Camboya,_2013-08-16,_DD_41.JPG",
  },
  {
    file: "Pub Street",
    author: "Radosław Botev",
    license: "CC BY 3.0 pl",
    url: "https://commons.wikimedia.org/wiki/File:Pub_Street,_Siem_Reap.jpg",
  },
  {
    file: "Koh Rong",
    author: "Wikirictor",
    license: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Cambodia_island_paradise_koh_rong_sanloem.jpg",
  },
  {
    file: "Lazy Beach",
    author: "Treehill",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Lazy_Beach,_Koh_Rong_Sanloem.jpg",
  },
  {
    file: "Kampot riverfront",
    author: "Adam Jones",
    license: "CC BY-SA 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Kampot_Riverfront_Scene_-_Kampot_-_Cambodia_(48501740381).jpg",
  },
  {
    file: "Kep crab with green pepper",
    author: "Eric Yeargan",
    license: "CC BY 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Fried_crab_with_green_pepper.jpg",
  },
  {
    file: "Kep beach",
    author: "PsamatheM",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:06-Kep_Beach_Cambodia-nX-19.jpg",
  },
  {
    file: "Bou Sra waterfall",
    author: "Dtfman",
    license: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Bou_Sra_Waterfall,_Mondulkiri,_Cambodia.jpg",
  },
  {
    file: "Bokor Buddha",
    author: "Joedsalaver",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Preah_Puth_Padima_108-Meter_Tall_Buddha_Cambodia_in_Bokor_Mountain_2.jpg",
  },
  {
    file: "Phnom Penh palace",
    author: "Marcin Konsek",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:2016_Phnom_Penh,_Pa%C5%82ac_Kr%C3%B3lewski,_Pawilon_Chanchhaya_(02).jpg",
  },
  {
    file: "Tonle Sap",
    author: "Jakub Hałun",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:20171129_Tonle_Sap_Cambodia_6072_DxO.jpg",
  },
  {
    file: "Koh Ker",
    author: "PsamatheM",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:04-Koh_Ker-nX-14.jpg",
  },
  {
    file: "Siem Reap countryside",
    author: "LBM1948",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Siem_Reap,_varios_05.jpg",
  },
];

export default function CreditsPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-secondary">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-0 size-72 rounded-full bg-lime/40 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-[1100px] px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/70 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back home
          </Link>

          <div className="mt-8 max-w-2xl">
            <TosderMark className="size-12" />
            <h1 className="display mt-5 text-[clamp(2.8rem,6vw,5.4rem)] text-foreground">
              Photo credits.
            </h1>
            <p className="mt-5 text-sm leading-7 text-foreground/70 sm:text-base sm:leading-8">
              TosDer uses real documentary photography from Wikimedia Commons. The
              demo routes, creator profiles, prices, engagement, and rankings are
              synthetic demonstration data. Avatars are placeholder portraits from
              pravatar.cc and do not depict the named creators.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.5rem] bg-lime p-5 text-forest">
            <p className="display nums text-4xl">{credits.length}</p>
            <p className="mt-2 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/80">
              documentary photographs
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-lavender p-5 text-forest">
            <p className="font-heading text-lg font-semibold">Wikimedia Commons</p>
            <p className="mt-2 text-xs leading-5 text-forest/80">
              Each image keeps the license listed below. Follow the source link for
              the original file and full terms.
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-forest p-5 text-cream">
            <p className="font-heading text-lg font-semibold text-lime">Typefaces</p>
            <p className="mt-2 text-xs leading-5 text-cream/65">
              Space Grotesk, Geist, Geist Mono, and Kantumruy Pro, served through
              Google Fonts under the SIL Open Font License.
            </p>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-border bg-card">
          <div className="hidden grid-cols-[2rem_1.4fr_1fr_0.8fr_auto] gap-3 border-b border-border bg-muted px-5 py-3.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-foreground/70 sm:grid">
            <span>No.</span>
            <span>Photograph</span>
            <span>Author</span>
            <span>License</span>
            <span className="sr-only">Source</span>
          </div>
          <ul className="divide-y divide-border">
            {credits.map((credit, index) => (
              <li
                key={credit.file}
                className="group grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-4 py-4 text-xs transition-colors hover:bg-muted sm:grid-cols-[2rem_1.4fr_1fr_0.8fr_auto] sm:px-5"
              >
                <span className="nums font-heading text-[0.65rem] font-semibold text-foreground/70">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 sm:contents">
                  <span className="block font-heading text-sm font-semibold text-foreground">
                    {credit.file}
                  </span>
                  <span className="mt-0.5 block text-[0.7rem] text-muted-foreground sm:hidden">
                    {credit.author} · {credit.license}
                  </span>
                  <span className="hidden text-[0.8rem] text-muted-foreground sm:block">
                    {credit.author}
                  </span>
                  <span className="hidden text-[0.8rem] text-muted-foreground sm:block">
                    {credit.license}
                  </span>
                </div>
                <a
                  href={credit.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open the source for ${credit.file}`}
                  className="flex size-9 items-center justify-center rounded-full border border-border text-foreground/70 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 max-w-2xl text-xs leading-5 text-muted-foreground">
          Images were resized and converted to WebP for this demo. The license terms
          of each source still apply. Learn more about the routes and the people who
          publish them on the{" "}
          <Link href="/leaderboard" className="font-medium text-travel-deep hover:text-foreground">
            community leaderboard
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
