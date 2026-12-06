"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./venue-portal.module.css";

const counts = [1, 2, 3, 4, 5, 6, 7, 8];

function guestLabel(count: number) {
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "гость" : form === "few" ? "гостя" : "гостей"}`;
}

function Icon({ name }: { name: string }) {
  return <img src={`/portal/icons/${name}.svg`} alt="" aria-hidden="true" />;
}

function GlassMaterial({ children }: { children?: ReactNode }) {
  return (
    <>
      {children ?? <span className={styles.glassBlur} aria-hidden="true" />}
      <span className={styles.glassLuminosity} aria-hidden="true" />
      <span className={styles.glassFloor} aria-hidden="true" />
    </>
  );
}

export default function VenuePortal({ fontClassName }: { fontClassName: string }) {
  const [guests, setGuests] = useState(2);
  const [draftGuests, setDraftGuests] = useState(2);
  const [choosingGuests, setChoosingGuests] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const glassCanvasRef = useRef<HTMLCanvasElement>(null);
  const guestTrigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  useLayoutEffect(() => {
    const media = mediaRef.current;
    const card = cardRef.current;
    if (!media || !card) return;
    const measure = () => {
      const source = media.getBoundingClientRect();
      const target = card.getBoundingClientRect();
      card.style.setProperty("--backdrop-x", `${source.left - target.left}px`);
      card.style.setProperty("--backdrop-y", `${source.top - target.top}px`);
      card.style.setProperty("--backdrop-width", `${source.width}px`);
      card.style.setProperty("--backdrop-height", `${source.height}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(media);
    observer.observe(card);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = glassCanvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!video || !canvas || !context) return;
    let frame = 0;
    let animation = 0;
    let disposed = false;
    const draw = () => {
      if (video.readyState < 2 || !video.videoWidth || video.error) return;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      if (canvas.dataset.ready !== "true") canvas.dataset.ready = "true";
    };
    const update = () => {
      if (disposed) return;
      draw();
      if ("requestVideoFrameCallback" in video) frame = video.requestVideoFrameCallback(update);
      else animation = requestAnimationFrame(update);
    };
    video.addEventListener("seeked", draw);
    video.addEventListener("loadeddata", draw);
    update();
    return () => {
      disposed = true;
      if (frame) video.cancelVideoFrameCallback(frame);
      if (animation) cancelAnimationFrame(animation);
      video.removeEventListener("seeked", draw);
      video.removeEventListener("loadeddata", draw);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Keep the poster when autoplay is unavailable (for example, Low Power Mode).
    video.muted = true;
    void video.play().catch(() => setVideoPlaying(false));
  }, []);

  useEffect(() => {
    if (!choosingGuests && returnFocus.current) {
      guestTrigger.current?.focus({ preventScroll: true });
      returnFocus.current = false;
    }
  }, [choosingGuests]);

  function closeGuests(confirm = false) {
    if (confirm) setGuests(draftGuests);
    returnFocus.current = true;
    setChoosingGuests(false);
  }

  return (
    <main
      className={`${styles.portal} ${fontClassName}`}
      lang="ru"
      onKeyDown={(event) => {
        if (event.key === "Escape" && choosingGuests) closeGuests();
      }}
    >
      <div ref={mediaRef} className={styles.media} aria-hidden="true">
        <img className={styles.poster} src="/portal/poster.jpg" alt="" fetchPriority="high" />
        <video
          ref={videoRef}
          className={`${styles.video} ${videoPlaying ? styles.playing : ""}`}
          src="/portal/ranak.mp4"
          poster="/portal/poster.jpg"
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={() => setVideoPlaying(true)}
          onError={() => {
            setVideoPlaying(false);
            if (glassCanvasRef.current) delete glassCanvasRef.current.dataset.ready;
          }}
        />
        <div className={styles.overlay} />
      </div>

      <div className={styles.shell}>
        <header className={styles.toolbar}>
          <div className={`${styles.logo} ${styles.glass}`}>
            <GlassMaterial />
            <img src="/portal/logo.jpg" alt="Ранак" width="44" height="44" />
          </div>
        </header>

        <section ref={cardRef} className={`${styles.card} ${styles.glass}`} aria-labelledby="venue-title">
          <GlassMaterial>
            <span className={styles.videoGlass} aria-hidden="true">
              <canvas ref={glassCanvasRef} className={`${styles.glassFrame} ${styles.glassCanvas}`} />
              <img className={styles.glassFrame} src="/portal/poster.jpg" alt="" />
            </span>
          </GlassMaterial>
          <header className={styles.venue}>
            <div className={styles.nameAndRating}>
              <h1 id="venue-title">Ранак</h1>
              <span className={styles.rating} aria-label="Рейтинг 4,9 из 5">
                <Icon name="star" />4.9
              </span>
            </div>
            <p className={styles.address}>пл. Свободы 4, Минск</p>
          </header>

          <div className={choosingGuests ? styles.guestContent : styles.details}>
            <button
              ref={guestTrigger}
              type="button"
              className={styles.row}
              aria-expanded={choosingGuests}
              aria-controls="guest-options"
              onClick={() => {
                if (choosingGuests) closeGuests();
                else {
                  setDraftGuests(guests);
                  setChoosingGuests(true);
                }
              }}
            >
              <span className={styles.rowIcon}><Icon name="guests" /></span>
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>{guestLabel(choosingGuests ? draftGuests : guests)}</span>
                <span className={styles.description} id="guest-label">Количество гостей</span>
              </span>
              <span className={`${styles.chevron} ${choosingGuests ? styles.expanded : ""}`}><Icon name="chevron" /></span>
            </button>

            {choosingGuests ? (
              <fieldset id="guest-options" className={styles.guestOptions}>
                <legend className={styles.srOnly}>Количество гостей</legend>
                {counts.map((count) => (
                  <label key={count} className={styles.numberOption}>
                    <input
                      type="radio"
                      name="guests"
                      value={count}
                      checked={draftGuests === count}
                      onChange={() => setDraftGuests(count)}
                      aria-label={guestLabel(count)}
                    />
                    <span>{count}</span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <>
                <div className={styles.row}>
                  <span className={styles.rowIcon}><Icon name="calendar" /></span>
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>Сегодня</span>
                    <span className={styles.description}>Дата посещения</span>
                  </span>
                  <span className={styles.chevron}><Icon name="chevron" /></span>
                </div>
                <div className={styles.row}>
                  <span className={styles.rowIcon}><Icon name="clock" /></span>
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>11:30</span>
                    <span className={styles.description}>Время посещения</span>
                  </span>
                  <span className={styles.chevron}><Icon name="chevron" /></span>
                </div>
              </>
            )}
          </div>

          <footer className={styles.navigation}>
            {choosingGuests ? (
              <button type="button" className={styles.roundButton} aria-label="Назад" onClick={() => closeGuests()}>
                <Icon name="back" />
              </button>
            ) : (
              <button type="button" className={styles.roundButton} aria-label="QR-код" disabled>
                <Icon name="qrcode" />
              </button>
            )}
            <button
              type="button"
              className={styles.primaryButton}
              disabled={!choosingGuests}
              onClick={() => closeGuests(true)}
            >
              {choosingGuests ? "Выбрать" : "Забронировать"}
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
