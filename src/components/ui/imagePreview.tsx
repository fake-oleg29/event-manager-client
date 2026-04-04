import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

type Props = {
  images?: string[];
};

export const ImagePreview = ({ images = [] }: Props) => {
  const [open, setOpen] = useState(false);

  if (!images.length) return <span>-</span>;

  return (
    <>
      <div
        className="w-16 h-16 cursor-pointer overflow-hidden rounded-md border"
        onClick={() => setOpen(true)}
      >
        <img
          src={images[0]}
          alt="preview"
          className="w-full h-full object-cover"
        />
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        slides={images.map((src) => ({ src }))}
        styles={{
          container: {
            backgroundColor: "rgba(0,0,0,0.6)",
          },
        }}
      />
    </>
  );
};
