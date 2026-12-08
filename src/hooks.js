import { useEffect, useRef, useState } from "react";

export function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Запрет хранилища или переполнение не блокируют интерфейс.
    }
  }, [key, value]);

  return [value, setValue];
}

export function useHashRoute() {
  const read = () => window.location.hash.slice(1) || "/";
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  function navigate(next) {
    window.location.hash = next;
  }

  return [route, navigate];
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Плавный счётчик: при смене значения анимирует от прежнего к новому.
export function useCountUp(target, duration = 900) {
  const [shown, setShown] = useState(
    prefersReducedMotion() ? target : 0,
  );
  const shownRef = useRef(shown);

  useEffect(() => {
    if (prefersReducedMotion()) {
      shownRef.current = target;
      setShown(target);
      return undefined;
    }

    const from = shownRef.current;
    const start = performance.now();
    let frame;

    function tick(now) {
      const k = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - k, 4);
      const next = Math.round(from + (target - from) * eased);

      shownRef.current = next;
      setShown(next);

      if (k < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return shown;
}

// Перезапуск CSS-анимации на элементе.
export function playAnimation(element, className) {
  if (!element) return;

  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);

  element.addEventListener(
    "animationend",
    () => element.classList.remove(className),
    { once: true },
  );
}
