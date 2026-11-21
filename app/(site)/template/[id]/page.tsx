import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TemplateDetail } from "@/components/detail/template-detail";
import { getRelatedTemplates, getTemplate, templates } from "@/lib/data";

export function generateStaticParams() {
  return templates.map((template) => ({ id: template.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) return { title: "Route not found" };
  return {
    title: template.title,
    description: template.summary,
  };
}

async function TemplateContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();

  return (
    <TemplateDetail
      template={template}
      related={getRelatedTemplates(template)}
    />
  );
}

function TemplateFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-5 sm:px-8">
      <div className="h-3 w-52 animate-pulse rounded bg-sand-deep" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div>
          <div className="aspect-[16/10] animate-pulse rounded-[24px] bg-sand-deep sm:aspect-[16/9]" />
          <div className="mt-7 h-4 w-28 animate-pulse rounded bg-sand-deep" />
          <div className="mt-4 h-12 w-full max-w-lg animate-pulse rounded-xl bg-sand-deep" />
          <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded bg-sand-deep/80" />
          <div className="mt-8 h-24 animate-pulse rounded-2xl bg-white" />
        </div>
        <div className="hidden h-[420px] animate-pulse rounded-[22px] bg-white lg:block" />
      </div>
    </div>
  );
}

export default function TemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TemplateFallback />}>
      <TemplateContent params={params} />
    </Suspense>
  );
}
