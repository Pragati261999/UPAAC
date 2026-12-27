export default function PageHero({ eyebrow, title, description, children }) {
  return (
    <section className="cosmic-band star-field relative overflow-hidden">
      <div className="portal-container py-14 md:py-20">
        <div className="max-w-3xl">
          {eyebrow && (
            <p className="font-heading text-sm font-semibold uppercase tracking-widest text-gold">{eyebrow}</p>
          )}
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white md:text-5xl">{title}</h1>
          {description && <p className="mt-4 text-base leading-relaxed text-white/75 md:text-lg">{description}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}