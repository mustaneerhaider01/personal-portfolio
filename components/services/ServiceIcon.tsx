import { Bot, Layers, LibraryBig, Sparkles } from "lucide-react";

import type { ServiceIcon as ServiceIconName } from "@/lib/site";

const ICONS = { apps: Layers, agent: Bot, rag: LibraryBig, llm: Sparkles } satisfies Record<ServiceIconName, unknown>;

export function ServiceIcon({ icon, className }: { icon: ServiceIconName; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
