import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Province } from "@/lib/data";

export function ProvinceTile({ province }: { province: Province }) {
  return (
    <Link
      href={`/explore?province=${province.slug}`}
      className="group relative flex aspect-[4/5] min-w-0 flex-col justify-end overflow-hidden rounded-2xl bg-ink p-4 text-white sm:p-5"
    >
      <Image
        src={province.image}
        alt={province.imageAlt}
        fill
        sizes="(max-width: 768px) 50vw, 20vw"
        className="object-cover opacity-90 transition-transform duration-[900ms] group-hover:scale-[1.05]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
      <div className="relative">
        <p className="font-khmer text-sm text-white/90">{province.khmer}</p>
        <div className="mt-1 flex items-end justify-between gap-2">
          <div>
            <h3 className="text-[1.2rem] font-semibold leading-tight">
              {province.name}
            </h3>
            <p className="nums mt-1 text-xs text-white/90">
              {province.count} routes
            </p>
          </div>
          <span className="flex size-8 items-center justify-center rounded-full bg-white/14 backdrop-blur transition-colors group-hover:bg-gold group-hover:text-ink">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
