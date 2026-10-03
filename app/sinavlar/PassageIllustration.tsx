import type { SharedPassage } from "./model";
import { validQuestionImage } from "./question-layout";
export default function PassageIllustration({text, passage}: {text:string;passage?:SharedPassage}) {
  const image = passage?.image;
  const visible = image && validQuestionImage(image);
  const position = passage?.imagePosition || "side";
  const preferredWidth = Math.max(35,Math.min(150,passage?.imageWidth || (position === "side" ? 65 : 100)));
  const width = visible ? Math.min(preferredWidth,85 * image.width / image.height) : preferredWidth;
  return <div className={`draft-passage ${visible ? `draft-passage-illustrated draft-passage-image-${position}` : ""}`}>
    {visible && <figure className="draft-passage-image">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt="Okuma metnine ait görsel" style={{width:`${width}mm`,maxHeight:"85mm",aspectRatio:`${image.width} / ${image.height}`}} />
    </figure>}
    <p className="draft-text">{text}</p>
  </div>;
}
