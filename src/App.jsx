import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './App.css';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [coverConfetti, setCoverConfetti] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [magicBursts, setMagicBursts] = useState([]);
  const coverHeadingId = useId();
  const insideHeadingId = useId();
  const messageSectionId = useId();
  const appShellRef = useRef(null);
  const burstTimeoutsRef = useRef([]);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 50 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 3.5,
        duration: 6 + Math.random() * 7,
        color: ['#9b7bff', '#5fe0b8', '#ffe066', '#ff6f91', '#62d2a2'][
          index % 5
        ],
        scale: 0.7 + Math.random() * 0.6,
        drift: Math.random() * 70 - 35
      })),
    []
  );

  const backgroundSparkles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        const palette = [
          '#ff6f91',
          '#ffe066',
          '#9b7bff',
          '#5fe0b8',
          '#62d2ff'
        ];
        const symbols = ['✦', '✸', '✹', '✶', '✺'];

        return {
          id: index,
          top: Math.random() * 100,
          left: Math.random() * 100,
          delay: Math.random() * 18,
          duration: 12 + Math.random() * 18,
          driftX: Math.random() * 160 - 80,
          driftY: Math.random() * 120 - 60,
          scale: 0.65 + Math.random() * 1.1,
          symbol: symbols[index % symbols.length],
          color: palette[index % palette.length]
        };
      }),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    mediaQuery.addEventListener('change', updatePreference);

    return () => {
      mediaQuery.removeEventListener('change', updatePreference);
    };
  }, []);

  useEffect(() => {
    if (!coverConfetti) {
      return;
    }

    const timeout = setTimeout(() => {
      setCoverConfetti(false);
    }, 5000);

    return () => clearTimeout(timeout);
  }, [coverConfetti]);

  useEffect(() => {
    if (!confettiActive) {
      return;
    }

    const timeout = setTimeout(() => {
      setConfettiActive(false);
    }, 6000);

    return () => clearTimeout(timeout);
  }, [confettiActive]);

  const openCard = () => {
    setIsOpen(true);
    setConfettiActive(true);
    setCoverConfetti(false);
  };

  const closeCard = () => {
    setIsOpen(false);
    setConfettiActive(false);
    setCoverConfetti(true);
  };

  const showConfetti = (!isOpen && coverConfetti) || confettiActive;

  useEffect(() => {
    return () => {
      burstTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      burstTimeoutsRef.current = [];
    };
  }, []);

  const handleMagicBurst = (event) => {
    if (prefersReducedMotion) {
      return;
    }

    if (!appShellRef.current) {
      return;
    }

    if (event.button && event.button !== 0) {
      return;
    }

    const interactiveAncestor = event.target.closest('button, a, input, textarea');
    if (interactiveAncestor) {
      return;
    }

    const rect = appShellRef.current.getBoundingClientRect();
    const left = ((event.clientX - rect.left) / rect.width) * 100;
    const top = ((event.clientY - rect.top) / rect.height) * 100;

    if (Number.isNaN(left) || Number.isNaN(top)) {
      return;
    }

    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setMagicBursts((existing) => [
      ...existing,
      {
        id,
        left,
        top,
        hue: Math.floor(260 + Math.random() * 80),
        scale: 0.75 + Math.random() * 0.9
      }
    ]);

    const timeoutId = window.setTimeout(() => {
      setMagicBursts((existing) => existing.filter((burst) => burst.id !== id));
      burstTimeoutsRef.current = burstTimeoutsRef.current.filter(
        (timeout) => timeout !== timeoutId
      );
    }, 1400);

    burstTimeoutsRef.current.push(timeoutId);

    if (!confettiActive) {
      setConfettiActive(true);
    }
  };

  return (
    <>
      <a className="skip-link" href={`#${messageSectionId}`}>
        Skip to the message
      </a>
      <div className="app-shell" ref={appShellRef} onPointerDown={handleMagicBurst}>
        <div className="background-sparkles" aria-hidden="true">
          {backgroundSparkles.map((sparkle) => (
            <span
              key={sparkle.id}
              className="background-sparkle"
              style={{
                top: `${sparkle.top}%`,
                left: `${sparkle.left}%`,
                '--sparkle-duration': `${sparkle.duration}s`,
                '--sparkle-delay': `${-sparkle.delay}s`,
                '--drift-x': `${sparkle.driftX}px`,
                '--drift-y': `${sparkle.driftY}px`,
                '--sparkle-scale': sparkle.scale,
                color: sparkle.color
              }}
            >
              {sparkle.symbol}
            </span>
          ))}
        </div>
        <div className="magic-bursts" aria-hidden="true">
          {magicBursts.map((burst) => (
            <span
              key={burst.id}
              className="magic-burst"
              style={{
                top: `${burst.top}%`,
                left: `${burst.left}%`,
                '--burst-hue': burst.hue,
                '--burst-scale': burst.scale
              }}
            />
          ))}
        </div>
        <main className="card-shell" aria-live="polite">
          {showConfetti && (
            <div className="confetti" aria-hidden="true">
              {confettiPieces.map((piece) => (
                <span
                  key={piece.id}
                  className="confetti-piece"
                  style={{
                    left: `${piece.left}%`,
                    animationDelay: `${piece.delay}s`,
                    animationDuration: `${piece.duration}s`,
                    backgroundColor: piece.color,
                    '--drift': `${piece.drift}px`,
                    '--piece-scale': `${piece.scale}`
                  }}
                />
              ))}
            </div>
          )}

          <section
            className="card-side card-side--cover"
            aria-labelledby={coverHeadingId}
            hidden={isOpen}
          >
            <p className="card-subtitle" aria-hidden="true">
              For Maddy
            </p>
            <h1 id={coverHeadingId}>Happy Birthday!</h1>
            <p className="card-cover-text">
              Time to celebrate the absolute legend that is you! 🎉
            </p>
            <button
              type="button"
              className="card-toggle"
              aria-controls={messageSectionId}
              aria-expanded={isOpen}
              onClick={openCard}
            >
              Open the card
            </button>
          </section>

          <section
            id={messageSectionId}
            className="card-side card-side--inside"
            aria-labelledby={insideHeadingId}
            hidden={!isOpen}
          >
            <h2 id={insideHeadingId}>Dear Maddy,</h2>
            <div className="floating-stickers" aria-hidden="true">
              <span>🌙</span>
              <span>✨</span>
              <span>🛍️</span>
            </div>
            <p>
              You're one of the coolest people I know 💕 You make everything more fun ✨,
              you're so talented with all of your hobbies (tech & tactile!!!) 💻🪡, & you're always
              looking out for everyone 👯‍♀️ You deserve all the good things 🌟, & I'm so happy you're
              my friend! 💖
            </p>
            <ul className="card-wishes">
              <li>Here's hoping this year brings you tons of laughs & fun adventures 🤩</li>
              <li>May you find that perfect thrift store find that makes u text the group chat 💃</li>
              <li>May you get to work on COOL projects that really excite you & make you proud 💅</li>
            </ul>
            <p>
              Thanks for being such an awesome friend 💝 & making everything better just by being you 💕
              Hope this year is filled with all your favorite things 🥳✨
            </p>
            <p className="card-signoff">CHEERS!🍻🎉💖, Ally</p>
            <button
              type="button"
              className="card-toggle card-toggle--secondary"
              onClick={closeCard}
            >
              Close card
            </button>
          </section>
        </main>
      </div>
    </>
  );
}
