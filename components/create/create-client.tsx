"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  ImageIcon,
  Lightbulb,
  MapPin,
  Plus,
  Save,
  Send,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  money,
  provinces,
  travelStyles,
  type TimeOfDay,
  type TravelStyle,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type DraftStop = {
  id: string;
  place: string;
  description: string;
  mapUrl: string;
  cost: number;
  tip: string;
  time: TimeOfDay;
};

type DraftDay = {
  id: string;
  title: string;
  stops: DraftStop[];
};

type Draft = {
  title: string;
  provinceSlug: string;
  budget: number;
  style: TravelStyle;
  cover: string;
  coverLabel: string;
  summary: string;
  itinerary: DraftDay[];
};

const timeOptions: TimeOfDay[] = ["Morning", "Afternoon", "Evening"];

const coverOptions = [
  {
    src: "/images/angkor-dawn.webp",
    label: "Angkor dawn",
    alt: "Angkor Wat at dawn",
  },
  {
    src: "/images/koh-rong.webp",
    label: "Island beach",
    alt: "A quiet beach on Koh Rong",
  },
  {
    src: "/images/kampot.webp",
    label: "Kampot river",
    alt: "Boats on the Kampot river",
  },
  {
    src: "/images/mondulkiri.webp",
    label: "Forest falls",
    alt: "A waterfall in Mondulkiri",
  },
  {
    src: "/images/phnom-penh.webp",
    label: "City gold",
    alt: "The Royal Palace in Phnom Penh",
  },
];

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const blankStop = (index: number): DraftStop => ({
  id: uid("stop"),
  place: "",
  description: "",
  mapUrl: "",
  cost: 0,
  tip: "",
  time: timeOptions[index % 3],
});

const blankDay = (): DraftDay => ({
  id: uid("day"),
  title: "",
  stops: [blankStop(0)],
});

const sampleDraft: Draft = {
  title: "The long way to the waterfalls",
  provinceSlug: "mondulkiri",
  budget: 190,
  style: "Friends",
  cover: "/images/mondulkiri.webp",
  coverLabel: "Forest falls",
  summary:
    "Two days of red roads, cold water, and the kind of roadside stops you only find by getting a little lost.",
  itinerary: [
    {
      id: "sample-day-1",
      title: "Red roads north",
      stops: [
        {
          id: "sample-stop-1",
          place: "Phnom Penh departure",
          description:
            "Leave the city before the traffic thickens. The road east is sealed and the last stretch turns to red dust.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Phnom+Penh+Cambodia",
          cost: 0,
          tip: "Download offline maps. The signal drops for long stretches.",
          time: "Morning",
        },
        {
          id: "sample-stop-2",
          place: "Sen Monorom market lunch",
          description:
            "A simple market lunch and a walk through the fruit stalls before checking in.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Sen+Monorom+Market",
          cost: 6,
          tip: "Carry small notes; change is scarce outside town.",
          time: "Afternoon",
        },
        {
          id: "sample-stop-3",
          place: "Sunset at the hill viewpoint",
          description:
            "A short drive east of town for the last light over the pine hills. Bring a layer.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Sen+Monorom+viewpoint",
          cost: 0,
          tip: "It gets cold quickly after sunset.",
          time: "Evening",
        },
      ],
    },
    {
      id: "sample-day-2",
      title: "Waterfall and a long lunch",
      stops: [
        {
          id: "sample-stop-4",
          place: "Bou Sra waterfall",
          description:
            "The main fall is loud and easy to reach. Walk the lower path for a quieter pool.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Bou+Sra+Waterfall+Cambodia",
          cost: 4,
          tip: "The rocks are slippery. Go barefoot only at the edges.",
          time: "Morning",
        },
        {
          id: "sample-stop-5",
          place: "Roadside coffee stop",
          description:
            "Mondulkiri coffee is grown in the hills. Find a stall and take your time.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Sen+Monorom+coffee",
          cost: 3,
          tip: "Ask for it strong. The local default is sweeter than you expect.",
          time: "Afternoon",
        },
        {
          id: "sample-stop-6",
          place: "Market dinner",
          description:
            "Grilled chicken, sticky rice, and an early night before the drive home.",
          mapUrl:
            "https://www.google.com/maps/search/?api=1&query=Sen+Monorom+Market",
          cost: 7,
          tip: "The market winds down by 8pm.",
          time: "Evening",
        },
      ],
    },
  ],
};

const stepLabels = ["Basic info", "Itinerary", "Preview"];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs text-destructive">
      {message}
    </p>
  );
}

function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <Label htmlFor={htmlFor} className="mb-2 block text-[0.8rem] text-ink">
      {children}
      {optional && (
        <span className="ml-1 text-xs font-normal text-stone">optional</span>
      )}
    </Label>
  );
}

export function CreateClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(sampleDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [customCover, setCustomCover] = useState("");

  const province = provinces.find((item) => item.slug === draft.provinceSlug);
  const coverSrc = customCover.trim() || draft.cover;
  const days = draft.itinerary.length;
  const nights = Math.max(days - 1, 0);
  const nightWord = nights === 1 ? "night" : "nights";
  const stopCount = draft.itinerary.reduce((n, day) => n + day.stops.length, 0);
  const stopCost = draft.itinerary.reduce(
    (total, day) => total + day.stops.reduce((sum, stop) => sum + stop.cost, 0),
    0,
  );

  const updateDraft = (patch: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const setDayCount = (count: number) => {
    const safeCount = Math.max(1, Math.min(14, count || 1));
    setDraft((current) => {
      const next = [...current.itinerary];
      while (next.length < safeCount) next.push(blankDay());
      if (next.length > safeCount) next.length = safeCount;
      return { ...current, itinerary: next };
    });
  };

  const updateDay = (dayId: string, patch: Partial<DraftDay>) =>
    setDraft((current) => ({
      ...current,
      itinerary: current.itinerary.map((day) =>
        day.id === dayId ? { ...day, ...patch } : day,
      ),
    }));

  const updateStop = (
    dayId: string,
    stopId: string,
    patch: Partial<DraftStop>,
  ) =>
    setDraft((current) => ({
      ...current,
      itinerary: current.itinerary.map((day) =>
        day.id === dayId
          ? {
              ...day,
              stops: day.stops.map((stop) =>
                stop.id === stopId ? { ...stop, ...patch } : stop,
              ),
            }
          : day,
      ),
    }));

  const addStop = (dayId: string) =>
    setDraft((current) => ({
      ...current,
      itinerary: current.itinerary.map((day) =>
        day.id === dayId
          ? { ...day, stops: [...day.stops, blankStop(day.stops.length)] }
          : day,
      ),
    }));

  const removeStop = (dayId: string, stopId: string) =>
    setDraft((current) => ({
      ...current,
      itinerary: current.itinerary.map((day) =>
        day.id === dayId
          ? { ...day, stops: day.stops.filter((stop) => stop.id !== stopId) }
          : day,
      ),
    }));

  const addDay = () => setDayCount(days + 1);

  const removeDay = (dayId: string) => {
    if (draft.itinerary.length === 1) {
      toast("Keep at least one day.", {
        description: "A route needs somewhere to begin.",
      });
      return;
    }
    setDraft((current) => ({
      ...current,
      itinerary: current.itinerary.filter((day) => day.id !== dayId),
    }));
  };

  const validateBasics = () => {
    const next: Record<string, string> = {};
    if (draft.title.trim().length < 6) {
      next.title = "Give the route a title of at least 6 characters.";
    }
    if (!draft.provinceSlug) next.province = "Choose a province.";
    if (!draft.budget || draft.budget < 1) {
      next.budget = "Add an on-the-ground budget.";
    }
    if (!coverSrc) next.cover = "Choose a cover image.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateItinerary = () => {
    const missing = draft.itinerary.some(
      (day) =>
        day.stops.length === 0 ||
        day.stops.some((stop) => stop.place.trim().length === 0),
    );
    if (missing) {
      setErrors({ itinerary: "Give every stop a place name before continuing." });
      return false;
    }
    setErrors({});
    return true;
  };

  const nextStep = () => {
    if (step === 0 && !validateBasics()) return;
    if (step === 1 && !validateItinerary()) return;
    setStep((current) => Math.min(2, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const publish = () => {
    if (!validateBasics()) {
      setStep(0);
      return;
    }
    if (!validateItinerary()) {
      setStep(1);
      return;
    }
    setConfirmOpen(true);
  };

  const checklist = [
    { label: "Route title", done: draft.title.trim().length >= 6 },
    { label: "Province", done: Boolean(draft.provinceSlug) },
    { label: "On-the-ground budget", done: draft.budget > 0 },
    { label: "Cover image", done: Boolean(coverSrc) },
    {
      label: "At least one stop per day",
      done: draft.itinerary.every(
        (day) => day.stops.length > 0 && day.stops.every((stop) => stop.place.trim()),
      ),
    },
    { label: "Practical tips", done: draft.itinerary.some((day) => day.stops.some((stop) => stop.tip.trim())) },
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.6rem,4.6vw,3.9rem)] leading-[1.02] text-ink">
            Build a route worth following.
          </h1>
          <p className="mt-4 max-w-xl text-[0.98rem] leading-7 text-stone">
            Add the real shape of the trip: where you stopped, what it cost, and
            the thing you wish someone had told you.
          </p>
        </div>
        <p className="max-w-[28ch] text-xs leading-5 text-stone lg:text-right">
          Demo mode. Drafts live in this tab and are not stored after a refresh.
        </p>
      </div>

      <div className="mt-9 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex items-center gap-2 sm:gap-4">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  if (index < step) setStep(index);
                }}
                disabled={index > step}
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                  index < step &&
                    "border-teal bg-teal text-white hover:bg-teal-deep",
                  index === step && "border-gold bg-gold text-ink",
                  index > step && "border-line bg-sand text-stone",
                )}
                aria-current={index === step ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${label}`}
              >
                {index < step ? <Check className="size-4" /> : index + 1}
              </button>
              <span
                className={cn(
                  "hidden truncate text-xs font-medium sm:block",
                  index === step ? "text-ink" : "text-stone",
                )}
              >
                {label}
              </span>
              {index < stepLabels.length - 1 && (
                <span
                  className={cn(
                    "mx-1 h-px flex-1 sm:mx-2",
                    index < step ? "bg-teal/40" : "bg-line",
                  )}
                />
              )}
            </div>
          ))}
        </div>
        <Progress
          aria-label="Template completion"
          value={((step + 1) / 3) * 100}
          className="mt-4 [&_[data-slot=progress-track]]:h-1 [&_[data-slot=progress-track]]:bg-sand-deep [&_[data-slot=progress-indicator]]:bg-gold"
        />
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="min-w-0">
          {step === 0 && (
            <div className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <div>
                <p className="text-sm font-semibold text-ink">The essentials</p>
                <p className="mt-1 text-xs leading-5 text-stone">
                  This is what people see before they open the route.
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <FieldLabel htmlFor="title">Title</FieldLabel>
                  <Input
                    id="title"
                    value={draft.title}
                    onChange={(event) => updateDraft({ title: event.target.value })}
                    placeholder="e.g. The slow way around Kampot"
                    aria-invalid={Boolean(errors.title)}
                    className="h-11 border-line bg-sand/30 px-3.5 text-[0.95rem]"
                  />
                  <FieldError message={errors.title} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="province">Province</FieldLabel>
                    <Select
                      value={draft.provinceSlug}
                      onValueChange={(value) =>
                        updateDraft({ provinceSlug: String(value) })
                      }
                      items={Object.fromEntries(
                        provinces.map((item) => [item.slug, item.name]),
                      )}
                    >
                      <SelectTrigger
                        id="province"
                        className="h-11 w-full border-line bg-sand/30 px-3.5"
                      >
                        <SelectValue placeholder="Choose a province" />
                      </SelectTrigger>
                      <SelectContent align="start">
                        {provinces.map((item) => (
                          <SelectItem key={item.slug} value={item.slug}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError message={errors.province} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="style">Travel style</FieldLabel>
                    <Select
                      value={draft.style}
                      onValueChange={(value) =>
                        updateDraft({ style: value as TravelStyle })
                      }
                      items={Object.fromEntries(
                        travelStyles.map((style) => [style, style]),
                      )}
                    >
                      <SelectTrigger
                        id="style"
                        className="h-11 w-full border-line bg-sand/30 px-3.5"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="start">
                        {travelStyles.map((style) => (
                          <SelectItem key={style} value={style}>
                            {style}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <FieldLabel htmlFor="days">Days</FieldLabel>
                    <Input
                      id="days"
                      type="number"
                      min={1}
                      max={14}
                      value={days}
                      onChange={(event) => setDayCount(Number(event.target.value))}
                      className="h-11 border-line bg-sand/30 px-3.5"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="nights">Nights</FieldLabel>
                    <Input
                      id="nights"
                      value={nights}
                      readOnly
                      aria-describedby="nights-note"
                      className="h-11 border-line bg-sand/60 px-3.5 text-stone"
                    />
                    <p id="nights-note" className="mt-1.5 text-[0.66rem] text-stone">
                      One fewer than days.
                    </p>
                  </div>
                  <div>
                    <FieldLabel htmlFor="budget">Budget (USD)</FieldLabel>
                    <div className="relative">
                      <Wallet className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
                      <Input
                        id="budget"
                        type="number"
                        min={0}
                        value={draft.budget || ""}
                        onChange={(event) =>
                          updateDraft({ budget: Number(event.target.value) })
                        }
                        aria-invalid={Boolean(errors.budget)}
                        className="h-11 border-line bg-sand/30 pl-9 pr-3.5"
                      />
                    </div>
                    <FieldError message={errors.budget} />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="summary" optional>
                    Short description
                  </FieldLabel>
                  <Textarea
                    id="summary"
                    rows={3}
                    maxLength={220}
                    value={draft.summary}
                    onChange={(event) =>
                      updateDraft({ summary: event.target.value })
                    }
                    placeholder="What makes this route useful? Keep it to two or three lines."
                    className="min-h-24 border-line bg-sand/30 px-3.5"
                  />
                  <p className="mt-1.5 text-[0.66rem] text-stone">
                    {draft.summary.length}/220 characters
                  </p>
                </div>

                <div>
                  <FieldLabel>Cover image</FieldLabel>
                  <div
                    role="radiogroup"
                    aria-label="Cover image"
                    className="grid grid-cols-3 gap-2 sm:grid-cols-5"
                  >
                    {coverOptions.map((option) => {
                      const selected = draft.cover === option.src && !customCover;
                      return (
                        <button
                          key={option.src}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={option.label}
                          onClick={() => {
                            setCustomCover("");
                            updateDraft({
                              cover: option.src,
                              coverLabel: option.label,
                            });
                          }}
                          className={cn(
                            "group overflow-hidden rounded-xl border p-1 text-left transition-all",
                            selected
                              ? "border-gold bg-gold-wash/60 ring-1 ring-gold/30"
                              : "border-line bg-white hover:border-teal/30",
                          )}
                        >
                          <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-sand-deep">
                            <Image
                              src={option.src}
                              alt={option.alt}
                              fill
                              sizes="120px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </span>
                          <span className="mt-1.5 flex items-center gap-1 px-0.5 pb-0.5 text-[0.62rem] font-medium text-stone">
                            {selected && <Check className="size-3 text-gold-ink" />}
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <FieldError message={errors.cover} />
                  <div className="mt-3">
                    <FieldLabel htmlFor="cover-url" optional>
                      Or paste an image URL
                    </FieldLabel>
                    <Input
                      id="cover-url"
                      type="url"
                      value={customCover}
                      onChange={(event) => setCustomCover(event.target.value)}
                      placeholder="https://…"
                      className="h-10 border-line bg-sand/30 px-3.5"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
                <p className="hidden text-xs text-stone sm:block">
                  You can change all of this later.
                </p>
                <Button
                  className="ml-auto h-11 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
                  onClick={nextStep}
                >
                  Next: itinerary
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">Day by day</p>
                  <p className="mt-1 text-xs leading-5 text-stone">
                    Add the stops in the order you did them. Times are a guide,
                    not a schedule.
                  </p>
                </div>
                <p className="nums text-xs text-stone">
                  {days} {days === 1 ? "day" : "days"} · {stopCount} stops ·{" "}
                  {money(stopCost)} listed
                </p>
              </div>

              {errors.itinerary && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive"
                >
                  {errors.itinerary}
                </p>
              )}

              <div className="mt-5 space-y-5">
                {draft.itinerary.map((day, dayIndex) => (
                  <section
                    key={day.id}
                    className="rounded-2xl border border-line bg-white p-5 sm:p-6"
                  >
                    <div className="flex items-start gap-3">
                      <span className="nums flex size-10 shrink-0 items-center justify-center rounded-full bg-gold-wash font-display text-lg text-gold-ink">
                        {String(dayIndex + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Label
                          htmlFor={`day-title-${day.id}`}
                          className="text-[0.7rem] font-medium text-stone"
                        >
                          Day {dayIndex + 1}
                        </Label>
                        <Input
                          id={`day-title-${day.id}`}
                          value={day.title}
                          onChange={(event) =>
                            updateDay(day.id, { title: event.target.value })
                          }
                          placeholder="Name this day (optional)"
                          className="mt-1 h-9 border-transparent bg-transparent px-0 font-display text-[1.2rem] shadow-none placeholder:text-stone focus-visible:border-transparent focus-visible:ring-0"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDay(day.id)}
                        aria-label={`Remove day ${dayIndex + 1}`}
                        className="flex size-8 items-center justify-center rounded-full text-stone transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-5 space-y-4">
                      {day.stops.map((stop, stopIndex) => (
                        <div
                          key={stop.id}
                          className="rounded-2xl border border-line/90 bg-sand/35 p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[0.68rem] font-semibold text-teal">
                              Stop {stopIndex + 1}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeStop(day.id, stop.id)}
                              aria-label={`Remove stop ${stopIndex + 1}`}
                              className="flex size-7 items-center justify-center rounded-full text-stone transition-colors hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
                            <div>
                              <FieldLabel htmlFor={`place-${stop.id}`}>
                                Place name
                              </FieldLabel>
                              <Input
                                id={`place-${stop.id}`}
                                value={stop.place}
                                onChange={(event) =>
                                  updateStop(day.id, stop.id, {
                                    place: event.target.value,
                                  })
                                }
                                placeholder="Where did you stop?"
                                className="h-10 border-line bg-white px-3"
                              />
                            </div>
                            <div>
                              <FieldLabel htmlFor={`cost-${stop.id}`}>
                                Cost (USD)
                              </FieldLabel>
                              <Input
                                id={`cost-${stop.id}`}
                                type="number"
                                min={0}
                                value={stop.cost || ""}
                                onChange={(event) =>
                                  updateStop(day.id, stop.id, {
                                    cost: Number(event.target.value),
                                  })
                                }
                                className="h-10 border-line bg-white px-3"
                              />
                            </div>
                          </div>

                          <div className="mt-3">
                            <Label className="mb-2 block text-[0.75rem] text-ink">
                              Time of day
                            </Label>
                            <div className="flex flex-wrap gap-1.5">
                              {timeOptions.map((time) => (
                                <button
                                  key={time}
                                  type="button"
                                  onClick={() =>
                                    updateStop(day.id, stop.id, { time })
                                  }
                                  aria-pressed={stop.time === time}
                                  className={cn(
                                    "h-8 rounded-full border px-3 text-xs font-medium transition-colors",
                                    stop.time === time
                                      ? "border-teal/30 bg-teal-soft text-teal-deep"
                                      : "border-line bg-white text-stone hover:text-teal",
                                  )}
                                >
                                  {time}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3">
                            <FieldLabel htmlFor={`description-${stop.id}`}>
                              Description
                            </FieldLabel>
                            <Textarea
                              id={`description-${stop.id}`}
                              rows={2}
                              value={stop.description}
                              onChange={(event) =>
                                updateStop(day.id, stop.id, {
                                  description: event.target.value,
                                })
                              }
                              placeholder="What happens here? Be practical."
                              className="min-h-16 border-line bg-white px-3"
                            />
                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div>
                              <FieldLabel
                                htmlFor={`map-${stop.id}`}
                                optional
                              >
                                Google Maps link
                              </FieldLabel>
                              <Input
                                id={`map-${stop.id}`}
                                type="url"
                                value={stop.mapUrl}
                                onChange={(event) =>
                                  updateStop(day.id, stop.id, {
                                    mapUrl: event.target.value,
                                  })
                                }
                                placeholder="https://maps.google.com/…"
                                className="h-10 border-line bg-white px-3"
                              />
                            </div>
                            <div>
                              <FieldLabel
                                htmlFor={`tip-${stop.id}`}
                                optional
                              >
                                Good to know
                              </FieldLabel>
                              <Input
                                id={`tip-${stop.id}`}
                                value={stop.tip}
                                onChange={(event) =>
                                  updateStop(day.id, stop.id, {
                                    tip: event.target.value,
                                  })
                                }
                                placeholder="One useful tip"
                                className="h-10 border-line bg-white px-3"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      className="mt-4 h-9 w-full rounded-full border-dashed border-teal/30 text-xs font-medium text-teal hover:bg-teal-soft"
                      onClick={() => addStop(day.id)}
                    >
                      <Plus className="size-3.5" />
                      Add a stop to day {dayIndex + 1}
                    </Button>
                  </section>
                ))}
              </div>

              <Button
                variant="outline"
                className="mt-5 h-12 w-full rounded-full border-dashed border-line bg-white text-sm font-medium text-stone hover:border-teal/30 hover:text-teal"
                onClick={addDay}
              >
                <Plus className="size-4" />
                Add another day
              </Button>

              <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
                <Button
                  variant="ghost"
                  className="h-11 rounded-full px-4 text-stone hover:text-ink"
                  onClick={previousStep}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
                <Button
                  className="h-11 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
                  onClick={nextStep}
                >
                  Next: preview
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Ready for a last look?
                    </p>
                    <p className="mt-1 text-xs leading-5 text-stone">
                      This is how the route will read. Check the practical bits,
                      then publish.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-2.5 py-1 text-[0.66rem] font-medium text-teal-deep">
                    <Circle className="size-2 fill-current" />
                    Draft
                  </span>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-[0.9fr_1.1fr]">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand-deep">
                    {coverSrc.startsWith("/") ? (
                      <Image
                        src={coverSrc}
                        alt={draft.coverLabel}
                        fill
                        sizes="(max-width: 640px) 100vw, 320px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${coverSrc})` }}
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/94 px-2.5 py-1 text-[0.66rem] font-medium text-ink">
                      {province?.name ?? "Province"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-teal">
                      {draft.style} · {days} days
                    </p>
                    <h2 className="mt-2 font-display text-[1.8rem] leading-[1.08] text-ink">
                      {draft.title || "Untitled route"}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-stone">
                      {draft.summary || "Add a short description in step one."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-3 text-xs text-stone">
                      <span className="nums inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-teal" />
                        {days}D / {nights}N
                      </span>
                      <span className="nums inline-flex items-center gap-1.5">
                        <Wallet className="size-3.5 text-teal" />
                        {money(draft.budget)}
                      </span>
                      <span className="nums inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-teal" />
                        {stopCount} stops
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <p className="text-sm font-semibold text-ink">Before you publish</p>
                <ul className="mt-4 space-y-2.5">
                  {checklist.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-2.5 text-sm text-stone"
                    >
                      {item.done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-teal" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-stone/40" />
                      )}
                      <span className={item.done ? "text-ink" : undefined}>
                        {item.label}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-sand/80 p-3 text-xs leading-5 text-stone">
                  <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-gold-ink" />
                  This is a demo. Publishing will not store the route on a server,
                  so use it to test the flow.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <Button
                  variant="ghost"
                  className="h-11 rounded-full px-4 text-stone hover:text-ink"
                  onClick={previousStep}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    className="h-11 rounded-full border-line px-5"
                    onClick={() =>
                      toast("Draft saved in this tab.", {
                        description: "Refreshing will clear the demo draft.",
                      })
                    }
                  >
                    <Save className="size-4" />
                    Save draft
                  </Button>
                  <Button
                    className="h-11 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
                    onClick={publish}
                  >
                    <Send className="size-4" />
                    Publish route
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium text-stone">Live preview</p>
            <span className="text-[0.66rem] text-stone">as seen in Explore</span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <div className="relative aspect-[4/3] bg-sand-deep">
              {coverSrc.startsWith("/") ? (
                <Image
                  src={coverSrc}
                  alt={draft.coverLabel}
                  fill
                  sizes="340px"
                  className="object-cover"
                />
              ) : (
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${coverSrc})` }}
                />
              )}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/94 px-2.5 py-1 text-[0.66rem] font-medium text-ink">
                <MapPin className="size-3 text-teal" />
                {province?.name ?? "Province"}
              </span>
              <span className="nums absolute right-3 top-3 rounded-full bg-white/94 px-2.5 py-1 text-[0.66rem] font-semibold text-ink">
                {money(draft.budget || 0)}
              </span>
            </div>
            <div className="p-5">
              <p className="text-xs text-teal">
                {draft.style} · {days} days · {nights} {nightWord}
              </p>
              <h3 className="mt-2 text-[1.05rem] font-semibold leading-snug text-ink">
                {draft.title || "Your route title"}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-stone">
                {draft.summary || "A short, useful description will appear here."}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[0.68rem] text-stone">
                <span className="flex items-center gap-1.5">
                  <span className="flex size-5 items-center justify-center rounded-full bg-teal text-[0.55rem] font-bold text-white">
                    Y
                  </span>
                  by you
                </span>
                <span className="nums">{stopCount} stops</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-white/60 p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-ink">
              <ImageIcon className="size-3.5 text-teal" />
              Cover note
            </p>
            <p className="mt-1.5 text-[0.7rem] leading-5 text-stone">
              A real photo of the place does more than a perfect one. Use the
              cover that looks like the day you actually had.
            </p>
          </div>

          {step === 2 && (
            <Button
              variant="ghost"
              className="mt-3 h-10 w-full justify-start rounded-full px-4 text-xs text-stone hover:text-teal"
              render={<Link href="/explore" />}
            >
              <ArrowLeft className="size-3.5" />
              Back to Explore
            </Button>
          )}
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              Publish “{draft.title || "this route"}”?
            </DialogTitle>
            <DialogDescription className="leading-6">
              This demo has no backend, so your route will not be stored after a
              refresh. The flow is here so you can feel how publishing works.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              className="h-10 rounded-full border-line"
              onClick={() => setConfirmOpen(false)}
            >
              Keep editing
            </Button>
            <Button
              className="h-10 rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
              onClick={() => {
                setConfirmOpen(false);
                setDoneOpen(true);
              }}
            >
              Publish demo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={doneOpen} onOpenChange={setDoneOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="flex size-12 items-center justify-center rounded-full bg-teal-soft text-teal">
            <CheckCircle2 className="size-6" />
          </div>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              That is a route.
            </DialogTitle>
            <DialogDescription className="leading-6">
              In the real product, it would now be live on your profile and in
              Explore. For this demo, the work stays in this tab.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              className="h-10 rounded-full border-line"
              onClick={() => setDoneOpen(false)}
            >
              Keep editing
            </Button>
            <Button
              className="h-10 rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
              onClick={() => {
                setDoneOpen(false);
                router.push("/profile?published=1");
              }}
            >
              View profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
