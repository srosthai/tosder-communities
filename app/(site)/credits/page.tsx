import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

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
    file: "Banteay Srei",
    author: "Olaf Tausch",
    license: "CC BY 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Banteay_Srei_32a.jpg",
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
    file: "Kep crab market",
    author: "PsamatheM",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:06-Kep_Crab_Market_Cambodia-nX-12.jpg",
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
    file: "Otres beach",
    author: "Dmitry Makeev",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Otres_Beach_-_Sihanoukville.jpg",
  },
  {
    file: "Koh Ker",
    author: "PsamatheM",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:04-Koh_Ker-nX-14.jpg",
  },
  {
    file: "Ream nature",
    author: "Dmitry Makeev",
    license: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Nature_of_Cambodia._Ream.jpg",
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
    <div className="mx-auto w-full max-w-[900px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone transition-colors hover:text-teal"
      >
        <ArrowLeft className="size-3.5" />
        Back home
      </Link>

      <div className="mt-7 max-w-2xl">
        <h1 className="font-display text-[clamp(2.5rem,5vw,3.8rem)] leading-[1.02] text-ink">
          Photo credits.
        </h1>
        <p className="mt-4 text-[0.98rem] leading-7 text-stone">
          TosDer uses real documentary photography from Wikimedia Commons. The
          demo routes, creator profiles, prices, and counts are synthetic.
          Avatars are placeholder portraits from pravatar.cc and do not depict
          the named creators.
        </p>
      </div>

      <div className="mt-9 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[1.4fr_1fr_0.8fr_auto] gap-3 border-b border-line bg-sand-deep/40 px-4 py-3 text-[0.68rem] font-medium text-stone sm:grid sm:px-5">
          <span>Photograph</span>
          <span>Author</span>
          <span>License</span>
          <span className="sr-only">Source</span>
        </div>
        <ul className="divide-y divide-line">
          {credits.map((credit) => (
            <li
              key={credit.file}
              className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 text-xs sm:grid-cols-[1.4fr_1fr_0.8fr_auto] sm:px-5"
            >
              <div className="min-w-0 sm:contents">
                <span className="block font-medium text-ink">{credit.file}</span>
                <span className="mt-0.5 block text-[0.7rem] text-stone sm:mt-0">
                  {credit.author} · {credit.license}
                </span>
              </div>
              <a
                href={credit.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open the source for ${credit.file}`}
                className="flex size-7 items-center justify-center rounded-full text-stone transition-colors hover:bg-teal-soft hover:text-teal"
              >
                <ExternalLink className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 max-w-2xl text-xs leading-5 text-stone">
        Images were resized and converted to WebP for this demo. The license
        terms of each source still apply. Typefaces are Gloock, Hanken Grotesk,
        and Kantumruy Pro, served through Google Fonts under the SIL Open Font
        License.
      </p>
    </div>
  );
}
