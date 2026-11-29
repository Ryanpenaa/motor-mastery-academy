import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const feedbackImages = [
  "/Conversa%20WhatsApp%20sobre%20curso%20de%20motos-1.webp",
  "/Conversa%20no%20WhatsApp%20sobre%20curso%20de%20mec%C3%A2nica-2.webp",
  "/Conversa%20sobre%20curso%20de%20mec%C3%A2nica%20de%20motos-3.webp",
  "/Conversa%20de%20WhatsApp%20sobre%20curso%20de%20motos-4.webp",
  "/7ec3c01e-1afa-4c4b-b31b-a9e8c3eb97fb.webp",
  "/e48d44ae-a1b6-43e9-a1dd-a54f5634083c.webp",
];

export function MotoReviews() {
  const [viewportRef, carousel] = useEmblaCarousel({ align: "center", loop: true, duration: 35 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => setActiveIndex(carousel.selectedScrollSnap());
    sync();
    carousel.on("select", sync);
    carousel.on("reInit", sync);
    return () => { carousel.off("select", sync); carousel.off("reInit", sync); };
  }, [carousel]);

  useEffect(() => {
    if (!carousel || paused) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) carousel.scrollNext();
    }, 3200);
    return () => window.clearInterval(interval);
  }, [carousel, paused]);

  return (
    <section id="avaliacoes" data-meta-section="avaliacoes" className="overflow-hidden bg-background py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-5 text-center md:px-8">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-widest text-primary">Depoimentos dos alunos</p>
        <h2 className="font-display text-3xl font-extrabold uppercase leading-tight md:text-5xl">O que nossos alunos estão dizendo</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">Confira os feedbacks compartilhados sobre a formação de mecânica de motos.</p>
      </div>
      <div
        className="mx-auto mt-8 max-w-[680px] px-2 sm:px-5"
        role="region"
        aria-label="Feedbacks de alunos"
        aria-roledescription="carrossel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
      >
        <div className="overflow-hidden" ref={viewportRef}>
          <div className="flex touch-pan-y items-center">
            {feedbackImages.map((src, index) => (
              <div
                key={src}
                role="group"
                aria-roledescription="slide"
                aria-label={`Feedback ${index + 1} de ${feedbackImages.length}`}
                className="min-w-0 shrink-0 grow-0 px-1.5 sm:px-2"
                style={{ flexBasis: "52.6%" }}
              >
                <img
                  src={src}
                  alt={`Conversa de feedback de aluno do curso de mecânica de motos, imagem ${index + 1}`}
                  className={`block h-auto w-full rounded-xl border border-border object-contain shadow-md transition-all duration-500 ${activeIndex === index ? "scale-100 opacity-100" : "scale-95 opacity-65"}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" onClick={() => carousel?.scrollPrev()} aria-label="Ver depoimento anterior" className="rounded-full border border-border bg-card p-2 text-foreground hover:border-primary"><ChevronLeft className="h-5 w-5" /></button>
          <div className="flex gap-2" aria-label={`Depoimento ${activeIndex + 1} de ${feedbackImages.length}`}>
            {feedbackImages.map((_, index) => (
              <button key={index} type="button" aria-label={`Ir para depoimento ${index + 1}`} aria-current={activeIndex === index ? "true" : undefined} onClick={() => carousel?.scrollTo(index)} className={`h-2 rounded-full transition-all ${activeIndex === index ? "w-6 bg-primary" : "w-2 bg-border"}`} />
            ))}
          </div>
          <button type="button" onClick={() => carousel?.scrollNext()} aria-label="Ver próximo depoimento" className="rounded-full border border-border bg-card p-2 text-foreground hover:border-primary"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </section>
  );
}
