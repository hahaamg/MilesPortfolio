// Server-side half of the project grid's cover images.
//
// ProjectCard is rendered inside a React island, which cannot run Astro's image
// optimizer, so it used to receive `image.src`: the untouched original. The
// eleven covers add up to about 4.5MB (the Ka-Ho-Sim cover alone is a 2880px,
// 1.8MB PNG), all requested at once on first load, for cards that are drawn
// around 350-600px wide.
//
// This runs in the page's frontmatter instead, at build time, and hands each
// card a plain srcset string so the browser picks a variant that fits the box.
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import type { ProjectItem } from "./projectsData";
import type { OptimizedCover } from "../components/ProjectCard";

// See COVER_SIZES in ProjectCard for how wide a card is drawn. The widest box
// is the single md column (~750px), so 1600 covers it at 2x.
const WIDTHS = [400, 640, 960, 1280, 1600];

async function optimizeCover(image: ImageMetadata | string): Promise<OptimizedCover> {
  if (typeof image === "string") return { src: image };

  // Never upscale: keep only widths the source can actually fill.
  const widths = WIDTHS.filter((w) => w <= image.width);
  if (widths.length === 0) widths.push(image.width);

  const variants = await Promise.all(
    widths.map((width) => getImage({ src: image, width, format: "webp" })),
  );

  return {
    // Fallback for browsers without srcset: a mid-size variant, never the original.
    src: variants[Math.min(1, variants.length - 1)].src,
    srcSet: variants.map((v, i) => `${v.src} ${widths[i]}w`).join(", "),
    width: image.width,
    height: image.height,
  };
}

export async function withOptimizedCovers(projects: ProjectItem[]) {
  return Promise.all(
    projects.map(async (project) => ({
      ...project,
      image: await optimizeCover(project.image),
    })),
  );
}
