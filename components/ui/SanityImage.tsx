import { Image, type ImageProps } from "next-sanity/image";

import { dataset, projectId } from "@/sanity/env";

/** next/image backed by the Sanity Image CDN (crop, hotspot and LQIP aware). */
export function SanityImage({ alt, ...props }: Omit<ImageProps, "projectId" | "dataset">) {
  return <Image projectId={projectId} dataset={dataset} alt={alt} {...props} />;
}
