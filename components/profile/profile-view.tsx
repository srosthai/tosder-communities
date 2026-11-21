"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  Edit3,
  MapPin,
  Share2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useLibrary } from "@/components/providers";
import { TemplateCard } from "@/components/template-card";
import {
  getCreatorStats,
  templates,
  type Creator,
} from "@/lib/data";

const coverByCreator: Record<string, { src: string; credit: string }> = {
  "dara-lim": { src: "/images/angkor-dawn.webp", credit: "David Sim / CC BY 2.0" },
  "sreyneang-keo": { src: "/images/koh-rong.webp", credit: "Wikirictor / CC BY-SA 3.0" },
  "vuthy-chhay": { src: "/images/kampot.webp", credit: "Adam Jones / CC BY-SA 2.0" },
  "chenda-meas": { src: "/images/siem-reap-rice.webp", credit: "LBM1948 / CC BY-SA 4.0" },
  "rithy-nou": { src: "/images/phnom-penh.webp", credit: "Marcin Konsek / CC BY-SA 4.0" },
  "sovann-prak": { src: "/images/bayon.webp", credit: "Krzysztof Golik / CC BY-SA 4.0" },
};

export function ProfileView({
  creator,
  isOwner,
  initialTab = "routes",
  showPublishedToast = false,
}: {
  creator: Creator;
  isOwner: boolean;
  initialTab?: "routes" | "saved";
  showPublishedToast?: boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { saved, isFollowing, toggleFollow } = useLibrary();
  const stats = getCreatorStats(creator.id);
  const cover = coverByCreator[creator.id] ?? coverByCreator["dara-lim"];
  const [profile, setProfile] = useState({
    name: creator.name,
    bio: creator.bio,
    location: creator.location,
  });
  const [editOpen, setEditOpen] = useState(false);
  const following = isFollowing(creator.id);
  const savedRoutes = templates.filter((template) => saved.includes(template.id));
  const canEdit = isOwner || (user?.creatorId === creator.id && isOwner);

  useEffect(() => {
    if (showPublishedToast) {
      toast("Your profile is ready for the next route.", {
        description: "Publishing is demo-only in this MVP.",
      });
    }
  }, [showPublishedToast]);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${profile.name} on TosDer`,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      toast("Profile link copied.");
    } catch {
      toast("Could not copy the link.", {
        description: "You can copy it from the address bar.",
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-6 sm:px-8">
      <section aria-labelledby="profile-name">
        <div className="relative h-[190px] overflow-hidden rounded-[24px] bg-sand-deep sm:h-[240px]">
          <Image
            src={cover.src}
            alt={`${profile.name}'s cover image`}
            fill
            sizes="(max-width: 1240px) 100vw, 1240px"
            loading="eager"
            preload
            className="object-cover"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent" />
          <a
            href="/credits"
            className="absolute bottom-3 right-3 rounded-full bg-ink/60 px-2.5 py-1 text-[0.66rem] text-white/90 backdrop-blur transition-colors hover:text-white"
          >
            Photo: {cover.credit}
          </a>
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/93 px-3 py-1.5 text-xs font-medium text-ink shadow-sm backdrop-blur">
            <MapPin className="size-3.5 text-teal" />
            {profile.location}
          </span>
        </div>

        <div className="relative px-1 sm:px-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="-mt-10 size-20 border-[5px] border-sand shadow-soft sm:-mt-12 sm:size-24">
                <AvatarImage src={creator.avatar} alt="" />
                <AvatarFallback>{profile.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="pt-2 sm:pt-3">
                <h1
                  id="profile-name"
                  className="font-display text-[clamp(2rem,3.4vw,2.9rem)] leading-none text-ink"
                >
                  {profile.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold-wash px-2.5 py-1 text-[0.66rem] font-semibold text-gold-ink">
                    <Sparkles className="size-3" />
                    Top {creator.rank} creator · {creator.score.toFixed(1)}
                  </span>
                  <span className="text-xs text-stone">
                    {profile.location} · Joined {creator.joined}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:pb-1">
              {canEdit ? (
                <Button
                  variant="outline"
                  className="h-10 rounded-full border-line bg-white px-4 text-xs font-medium"
                  onClick={() => setEditOpen(true)}
                >
                  <Edit3 className="size-3.5" />
                  Edit profile
                </Button>
              ) : (
                <Button
                  className={
                    following
                      ? "h-10 rounded-full bg-teal-soft px-4 text-xs font-semibold text-teal-deep hover:bg-teal-soft"
                      : "h-10 rounded-full bg-gold px-4 text-xs font-semibold text-ink hover:bg-gold-dark"
                  }
                  onClick={() => {
                    if (!user) {
                      toast("Log in to follow creators.", {
                        description: "It takes a demo second.",
                        action: {
                          label: "Log in",
                          onClick: () => {
                            router.push("/login");
                          },
                        },
                      });
                      return;
                    }
                    toggleFollow(creator.id);
                    toast(
                      following
                        ? `Unfollowed ${profile.name}.`
                        : `Following ${profile.name}.`,
                    );
                  }}
                >
                  {following ? <Check className="size-3.5" /> : <UserPlus className="size-3.5" />}
                  {following ? "Following" : "Follow"}
                </Button>
              )}
              <Button
                variant="outline"
                className="h-10 rounded-full border-line bg-white px-4 text-xs font-medium"
                onClick={share}
              >
                <Share2 className="size-3.5" />
                Share
              </Button>
            </div>
          </div>

          <div className="mt-5 grid gap-6 border-b border-line pb-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="max-w-[64ch] text-sm leading-7 text-stone">
                {profile.bio}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone">
                {creator.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className="rounded-full bg-white px-2.5 py-1 ring-1 ring-line"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-6 sm:gap-8 lg:justify-items-end">
              <div>
                <dd className="nums font-display text-[1.9rem] leading-none text-ink">
                  {stats.routes.length}
                </dd>
                <dt className="mt-1.5 text-[0.68rem] text-stone">templates</dt>
              </div>
              <div>
                <dd className="nums font-display text-[1.9rem] leading-none text-ink">
                  {stats.likes}
                </dd>
                <dt className="mt-1.5 text-[0.68rem] text-stone">total likes</dt>
              </div>
              <div>
                <dd className="nums font-display text-[1.9rem] leading-none text-ink">
                  {stats.saves}
                </dd>
                <dt className="mt-1.5 text-[0.68rem] text-stone">total saves</dt>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <Tabs defaultValue={initialTab} className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line">
          <TabsList variant="line" className="h-auto gap-6">
            <TabsTrigger
              value="routes"
              className="h-auto px-0 pb-3 text-sm text-stone data-active:text-ink"
            >
              Routes
              <span className="nums rounded-full bg-sand-deep px-1.5 py-0.5 text-[0.62rem] text-stone">
                {stats.routes.length}
              </span>
            </TabsTrigger>
            {canEdit && (
              <TabsTrigger
                value="saved"
                className="h-auto px-0 pb-3 text-sm text-stone data-active:text-ink"
              >
                Saved
                <span className="nums rounded-full bg-sand-deep px-1.5 py-0.5 text-[0.62rem] text-stone">
                  {savedRoutes.length}
                </span>
              </TabsTrigger>
            )}
          </TabsList>
          <p className="pb-3 text-xs text-stone">
            {initialTab === "saved" ? "The routes you kept." : "Routes shared by this traveler."}
          </p>
        </div>

        <TabsContent value="routes" className="mt-6">
          {stats.routes.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {stats.routes.map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          ) : (
            <EmptyPanel
              title="No routes yet."
              copy="Every good atlas starts with one line. Share the trip you already know."
              href="/create"
              action="Create a route"
            />
          )}
        </TabsContent>

        {canEdit && (
          <TabsContent value="saved" className="mt-6">
            {savedRoutes.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedRoutes.map((template) => (
                  <TemplateCard key={template.id} template={template} />
                ))}
              </div>
            ) : (
              <EmptyPanel
                title="Nothing saved yet."
                copy="Bookmark a route from Explore and it will wait here for the next trip."
                href="/explore"
                action="Find a route"
                icon={<Bookmark className="size-7 text-stone/50" />}
              />
            )}
          </TabsContent>
        )}
      </Tabs>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              Edit your profile
            </DialogTitle>
            <DialogDescription>
              Changes last for this demo session.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div>
              <Label htmlFor="profile-name-input" className="mb-2 block text-xs">
                Name
              </Label>
              <Input
                id="profile-name-input"
                value={profile.name}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                className="h-10 border-line"
              />
            </div>
            <div>
              <Label htmlFor="profile-location-input" className="mb-2 block text-xs">
                Location
              </Label>
              <Input
                id="profile-location-input"
                value={profile.location}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                className="h-10 border-line"
              />
            </div>
            <div>
              <Label htmlFor="profile-bio-input" className="mb-2 block text-xs">
                Bio
              </Label>
              <Textarea
                id="profile-bio-input"
                rows={4}
                value={profile.bio}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    bio: event.target.value,
                  }))
                }
                className="min-h-24 border-line"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="h-10 rounded-full border-line"
              onClick={() => {
                setProfile({
                  name: creator.name,
                  bio: creator.bio,
                  location: creator.location,
                });
                setEditOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              className="h-10 rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
              onClick={() => {
                if (!profile.name.trim()) {
                  toast("A name helps people find you.");
                  return;
                }
                setEditOpen(false);
                toast("Profile updated.", {
                  description: "This change is local to the demo session.",
                });
              }}
            >
              Save profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyPanel({
  title,
  copy,
  href,
  action,
  icon,
}: {
  title: string;
  copy: string;
  href: string;
  action: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/50 px-6 py-12 text-center">
      {icon ?? <MapPin className="size-7 text-stone/50" />}
      <h2 className="mt-4 font-display text-2xl text-ink">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-stone">{copy}</p>
      <Button
        className="mt-6 h-10 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
        render={<Link href={href} />}
      >
        {action}
      </Button>
    </div>
  );
}
