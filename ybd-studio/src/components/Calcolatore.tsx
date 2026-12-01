"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { VIDEOMAKER_A_VIDEO, euro, pianoGiusto } from "@/lib/offerta";

export default function Calcolatore() {
  const [video, setVideo] = useState(6);
  const id = useId();
  const piano = pianoGiusto(video);
  const videomaker = video * VIDEOMAKER_A_VIDEO;
  const risparmio = Math.max(0, videomaker - piano.mensile);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-[28px] bg-panna-2 p-7 md:p-9">
        <label htmlFor={id} className="titolo block text-[28px] md:text-[34px]">
          Quanti video ti servono al mese?
        </label>
        <p className="mt-6 flex items-baseline gap-3">
          <output htmlFor={id} className="titolo text-[88px] leading-none tabular-nums">
            {video}
          </output>
          <span className="text-grafite">{video === 1 ? "video" : "video"} al mese</span>
        </p>
        <input
          id={id}
          type="range"
          min={1}
          max={20}
          step={1}
          value={video}
          onChange={(e) => setVideo(Number(e.target.value))}
          className="mt-6 h-11 w-full cursor-pointer accent-[#16121F]"
          aria-valuetext={`${video} video al mese`}
        />
        <div className="mt-1 flex justify-between text-[14px] text-grafite">
          <span>1</span>
          <span>10</span>
          <span>20</span>
        </div>
      </div>

      <div className="flex flex-col rounded-[28px] bg-ink p-7 text-panna md:p-9" aria-live="polite">
        <p className="occhiello text-fumo">Il piano giusto per te</p>
        <p className="titolo mt-3 text-[56px] text-lime">{piano.nome}</p>
        <p className="mt-1 text-fumo">{euro(piano.mensile)} al mese</p>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-panna/10 pt-6">
          <div>
            <dt className="text-[15px] text-fumo">Con un videomaker a {euro(VIDEOMAKER_A_VIDEO)} a video</dt>
            <dd className="titolo mt-2 text-[34px] tabular-nums">{euro(videomaker)}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-fumo">Risparmi ogni mese</dt>
            <dd className="titolo mt-2 text-[34px] tabular-nums text-lime">{euro(risparmio)}</dd>
          </div>
        </dl>
        <Link href="/prezzi" className="btn btn-lime mt-auto self-start !mt-8">
          Vedi il piano {piano.nome} <span className="freccia" aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
