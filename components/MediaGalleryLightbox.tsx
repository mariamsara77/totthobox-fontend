"use client";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Download from "yet-another-react-lightbox/plugins/download";
import Counter from "yet-another-react-lightbox/plugins/counter";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";

interface MediaGalleryLightboxProps {
  open: boolean;
  close: () => void;
  index: number;
  slides: Array<{ src: string; alt: string }>;
  onForceDownload: (url: string) => void;
}

export default function MediaGalleryLightbox({
  open,
  close,
  index,
  slides,
  onForceDownload,
}: MediaGalleryLightboxProps) {
  return (
    <Lightbox
      open={open}
      close={close}
      index={index}
      slides={slides}
      plugins={[Zoom, Download, Counter]}
      zoom={{
        scrollToZoom: true,
        maxZoomPixelRatio: 3,
      }}
      counter={{ style: { top: 0, left: 0 } }}
      carousel={{ finite: slides.length === 1 }}
      on={{
        download: ({ index: idx }) => {
          const currentSlide = slides[idx];
          if (currentSlide?.src) {
            onForceDownload(currentSlide.src);
          }
        },
      }}
      render={{
        buttonPrev: slides.length <= 1 ? () => null : undefined,
        buttonNext: slides.length <= 1 ? () => null : undefined,
      }}
    />
  );
}
