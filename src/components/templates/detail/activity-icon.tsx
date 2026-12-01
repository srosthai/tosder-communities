import {
  BedDouble,
  Car,
  Coffee,
  Compass,
  Landmark,
  MapPin,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { ActivityType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const activityIcons: Record<ActivityType, LucideIcon> = {
  Attraction: Landmark,
  Food: Utensils,
  Transportation: Car,
  Accommodation: BedDouble,
  Shopping: ShoppingBag,
  Rest: Coffee,
  Adventure: Compass,
  Other: MapPin,
};

export function ActivityIcon({
  type,
  className,
}: {
  type: ActivityType;
  className?: string;
}) {
  const Icon = activityIcons[type] ?? MapPin;
  return <Icon aria-hidden className={cn("size-5", className)} />;
}
