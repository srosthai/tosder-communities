import Image from "next/image";
import { MapPin } from "lucide-react";

export function CommunityHeroCollage() {
  return (
    <div className="relative mx-auto mt-2 h-[330px] w-full max-w-[540px] sm:h-[440px] lg:mt-0 lg:h-[540px] lg:max-w-[600px]">
      <div
        aria-hidden
        className="absolute -left-2 top-[43%] size-24 rounded-full bg-lavender/60 sm:size-32"
      />

      <svg
        aria-hidden
        viewBox="0 0 140 60"
        className="absolute left-[26%] top-[2%] z-30 hidden w-24 text-foreground/35 sm:block lg:w-32"
        fill="none"
      >
        <path
          d="M4 42c18-14 34-20 54-17 14 2 25 9 37 3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="1 8"
        />
        <path
          d="M12 52c18-10 34-14 50-12"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="1 9"
        />
      </svg>

      <svg
        aria-hidden
        viewBox="0 0 64 64"
        className="absolute right-[2%] top-[-2%] z-40 hidden w-14 rotate-12 text-foreground sm:block lg:w-16"
        fill="none"
      >
        <path
          d="M6 28 58 6 40 58 30 36 6 28Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M30 36 58 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="m24 46-3 10 8-8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      <figure className="group absolute left-0 top-[3%] z-20 h-[31%] w-[33%] rotate-[3deg] overflow-hidden rounded-[1.25rem_1.25rem_3.25rem_1.25rem] border-[5px] border-white bg-mist shadow-card transition-transform duration-200 hover:rotate-0 sm:h-[30%]">
        <Image
          src="/images/siem-reap-rice.webp"
          alt="A farmer tending bright green rice fields outside Siem Reap"
          fill
          sizes="(max-width: 1024px) 33vw, 15vw"
          className="object-cover object-[58%_72%] transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </figure>

      <figure className="group absolute right-0 top-0 z-10 h-[78%] w-[76%] rotate-[1.4deg] overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_6rem] border-[6px] border-white bg-mist shadow-float transition-transform duration-200 hover:rotate-0">
        <Image
          src="/images/angkor-dawn.webp"
          alt="Angkor Wat at dawn, reflected in the lily pond"
          fill
          priority
          sizes="(max-width: 1024px) 72vw, 34vw"
          className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
        <figcaption className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-forest/85 px-3 py-1.5 text-[0.62rem] font-semibold text-cream backdrop-blur-sm sm:bottom-4 sm:right-4">
          <MapPin className="size-3 text-lime" aria-hidden />
          Siem Reap · dawn
        </figcaption>
      </figure>

      <figure className="group absolute bottom-[1%] left-0 z-30 h-[37%] w-[45%] -rotate-[2.5deg] overflow-hidden rounded-[1.5rem] border-[5px] border-white bg-mist shadow-float transition-transform duration-200 hover:rotate-0">
        <Image
          src="/images/pub-street.webp"
          alt="Tuk-tuks waiting along Pub Street in Siem Reap"
          fill
          sizes="(max-width: 1024px) 45vw, 21vw"
          className="object-cover object-[68%_center] transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </figure>

      <div className="absolute -bottom-1 right-1 z-40 hidden rotate-[3deg] rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-card sm:block">
        <p className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-foreground/70">
          Community board
        </p>
        <p className="mt-0.5 font-heading text-xs font-semibold text-foreground">
          Real routes. Real uses.
        </p>
      </div>
    </div>
  );
}
