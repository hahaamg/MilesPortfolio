/** A cover resized at build time by src/data/projectCovers.ts. */
export interface OptimizedCover {
  src: string;
  srcSet?: string;
  width?: number;
  height?: number;
}

// How wide a card is drawn: 1 column on phones and at md, 2 at sm and lg, 3 at
// xl, inside the main column beside the side nav.
const COVER_SIZES =
  "(min-width: 1280px) 30vw, (min-width: 1024px) 40vw, (min-width: 768px) 80vw, (min-width: 640px) 45vw, 100vw";

interface ProjectCardProps {
  title: string;
  description: string;
  image: OptimizedCover | string;
  link: string;
  category: string;
  /** Cards in the first row are above the fold: fetch them first, not lazily. */
  priority?: boolean;
}

export default function ProjectCard({ title, description, image, link, category, priority = false }: ProjectCardProps) {
  const cover: OptimizedCover = typeof image === 'string' ? { src: image } : image;

  return (
    <a href={link} className="group flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-lg">
        <img
          src={cover.src}
          srcSet={cover.srcSet}
          sizes={cover.srcSet ? COVER_SIZES : undefined}
          width={cover.width}
          height={cover.height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          alt={title}
          className="aspect-video w-full object-cover object-center transition-transform duration-500 ease-in-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center">
          <span className="text-white text-sm tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-white/60 px-4 py-2 rounded-full">
            View Project
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="w-fit px-3 py-0.5 border border-zinc-700 rounded-full text-zinc-500 text-xs tracking-widest uppercase">
          {category}
        </span>
        <h2 className="text-zinc-100 font-medium text-base leading-snug group-hover:text-white transition-colors duration-200">{title}</h2>
        <p className="text-zinc-500 text-sm leading-relaxed">{description}</p>
      </div>
    </a>
  );
}
