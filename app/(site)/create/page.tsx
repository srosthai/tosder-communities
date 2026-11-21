import type { Metadata } from "next";
import { CreateClient } from "@/components/create/create-client";

export const metadata: Metadata = {
  title: "Create a template",
  description:
    "Turn a real Cambodia trip into a useful day-by-day route with costs, tips, and a cover photo.",
};

export default function CreatePage() {
  return <CreateClient />;
}
