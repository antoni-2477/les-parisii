import { useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import front from "@/assets/product-cap-front-gris.png.asset.json";
import profile from "@/assets/product-cap-profile.jpg.asset.json";
import back from "@/assets/product-cap-back.jpg.asset.json";
import inside from "@/assets/cap-inside-v2.jpg.asset.json";
import visor from "@/assets/cap-visor-sticker.jpg.asset.json";
import goldLabel from "@/assets/cap-gold-label.jpg.asset.json";
import redTag from "@/assets/cap-red-tag.jpg.asset.json";
import etiquette from "@/assets/product-cap-etiquette.png.asset.json";
import carteSerie from "@/assets/card-serie.jpeg.asset.json";
import broderie from "@/assets/product-cap-broderie.png.asset.json";
import { useTranslation } from "react-i18next";

const media: { src: string; cover?: boolean }[] = [
  { src: front.url }, { src: profile.url }, { src: back.url }, { src: inside.url },
  { src: etiquette.url, cover: true }, { src: broderie.url, cover: true },
  { src: visor.url, cover: true }, { src: goldLabel.url, cover: true }, { src: redTag.url, cover: true }, { src: carteSerie.url },
];

export function ProductGallery() {
  const { t } = useTranslation();
  const texts = t("gallery.photos", { returnObjects: true }) as { label: string; alt: string }[];
  const photos = media.map((m, i) => ({ ...m, label: texts[i]?.label ?? "", alt: texts[i]?.alt ?? "" }));
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const photo = photos[selected] ?? photos[0];
  if (!photo) return null;
  const move = (step: number) => setSelected((current) => (current + step + photos.length) % photos.length);

  return (
    <div className="min-w-0">
      <div className="relative aspect-square w-full overflow-hidden">
        <img src={photo.src} alt={photo.alt} className={`h-full w-full ${photo.cover ? "object-cover" : "object-contain"}`} fetchPriority="high" />
        <Button variant="outline" size="icon" onClick={() => setZoomed(true)} aria-label={t("gallery.zoom")} title={t("gallery.zoom")} className="absolute bottom-4 right-4 rounded-none shadow-none">
          <ZoomIn />
        </Button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5" aria-label={t("gallery.thumbs")}>
        {photos.map((item, index) => (
          <Button key={item.label} variant="ghost" onClick={() => setSelected(index)} aria-label={item.label} aria-pressed={selected === index} className={`h-auto aspect-square w-full overflow-hidden rounded-none border-2 p-0 hover:opacity-80 ${selected === index ? "border-primary" : "border-transparent"}`}>
            <img src={item.src} alt={item.label} className={`h-full w-full ${item.cover ? "object-cover" : "object-contain"}`} />
          </Button>
        ))}
      </div>
      <p className="caption mt-3 text-muted-foreground">{photo.label} — {selected + 1} / {photos.length}</p>
      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="max-w-[min(94vw,1000px)] rounded-none p-5" onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}>
          <DialogTitle className="font-serif font-normal tracking-normal">{t("product.name")}</DialogTitle>
          <DialogDescription className="sr-only">{photo.label}</DialogDescription>
          <img src={photo.src} alt={photo.alt} className="mx-auto max-h-[70vh] w-full object-contain" />
          <div className="flex items-center justify-between">
            <Button variant="outline" size="icon" aria-label={t("gallery.prev")} onClick={() => move(-1)}><ChevronLeft /></Button>
            <span className="caption">{photo.label} — {selected + 1} / {photos.length}</span>
            <Button variant="outline" size="icon" aria-label={t("gallery.next")} onClick={() => move(1)}><ChevronRight /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}