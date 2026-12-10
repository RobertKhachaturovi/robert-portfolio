import Image from "next/image";
import { ABOUT_SECTION_PHOTO_SRC } from "@/components/portfolio/sections/about-photo";

type Props = {
  alt: string;
};

export function AboutSectionPhoto({ alt }: Props) {
  return (
    <div className="about-section__photo-frame">
      <div className="about-section__photo-inner">
        <Image
          className="about-section__photo-img"
          src={ABOUT_SECTION_PHOTO_SRC}
          alt={alt}
          width={400}
          height={400}
          sizes="(max-width: 640px) 168px, 176px"
          priority={false}
        />
      </div>
    </div>
  );
}