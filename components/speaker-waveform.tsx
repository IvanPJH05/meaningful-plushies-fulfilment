import { useMemo } from "react";
import { holdAt, rate, releaseTime, waveformPeaks } from "@/lib/speaker-audio";
import { useLanguage } from "./dashboard-language";
import styles from "./speaker.module.css";

const percent = (fraction:number) => (100 * fraction) + "%";

// Only redraw the bars when the playback buffer changes. The moving cursor
// and played colour use the same AudioContext clock as the large instructions.
function drawBars(samples:Float32Array) {
  const peaks = waveformPeaks(samples, 320);
  const scale = Math.max(0.001, ...peaks);
  const path = Array.from(peaks, (peak, i) => {
    if (!peak) return "";
    const height = Math.round(37 * Math.sqrt(peak / scale));
    return height ? `M${3*i+1.5} ${40-height}v${2*height}` : "";
  }).join("");
  return <svg viewBox={`0 0 ${peaks.length*3} 80`} preserveAspectRatio="none" aria-hidden="true">
    <path d={path} stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

export function SpeakerWaveform({samples,original,progress}:{
  samples:Float32Array; original:boolean; progress:number;
}) {
  const {t} = useLanguage();
  const duration = samples.length / rate;
  const hold = percent(holdAt / duration);
  const release = percent(1 - releaseTime / duration);
  const cursor = percent(progress);
  const bars = useMemo(() => drawBars(samples), [samples]);
  return <div className={styles.wave} role="progressbar" aria-label={t(original?"Playing original":"Voice")}
    aria-valuenow={Math.round(progress*100)}>
    {!original && <div className={styles.cues} aria-hidden="true">
      <strong style={{width:hold}}>{t("HOLD")}</strong>
      <strong style={{width:percent(releaseTime/duration)}}>{t("RELEASE")}</strong>
    </div>}
    <div className={styles.track}>
      {!original && <>
        <span className={styles.waitZone} style={{width:hold}}/>
        <span className={styles.releaseZone} style={{left:release}}/>
      </>}
      {bars}
      <div className={styles.played} style={{clipPath:`inset(0 ${percent(1-progress)} 0 0)`}}>{bars}</div>
      <span className={styles.cursor} style={{left:cursor}}/>
    </div>
  </div>;
}
