import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return startOfDay(d);
}

function randomDateBetween(min, max, exclude) {
  const minMs = startOfDay(min).getTime();
  const maxMs = startOfDay(max).getTime();

  if (minMs >= maxMs) return new Date(minMs);

  const dayMs = 24 * 60 * 60 * 1000;
  const totalDays = Math.floor((maxMs - minMs) / dayMs);

  let result;
  let tries = 0;

  do {
    const offset = Math.floor(Math.random() * (totalDays + 1));
    result = new Date(minMs + offset * dayMs);
    tries++;
  } while (
    exclude &&
    startOfDay(result).getTime() === startOfDay(exclude).getTime() &&
    tries < 20
  );

  return result;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function AnnoyingBirthdatePicker() {
  const absoluteMin = useMemo(() => new Date(1900, 0, 1), []);
  const absoluteMax = useMemo(() => startOfDay(new Date()), []);

  const [lowerBound, setLowerBound] = useState(absoluteMin);
  const [upperBound, setUpperBound] = useState(absoluteMax);
  const [currentGuess, setCurrentGuess] = useState(() =>
    randomDateBetween(absoluteMin, absoluteMax)
  );
  const [complete, setComplete] = useState(false);

  function submitExactDate() {
    setComplete(true);
  }

  function chooseDirection(direction) {
    if (complete) return;

    let nextLower = lowerBound;
    let nextUpper = upperBound;

    if (direction === "earlier") {
      nextUpper = addDays(currentGuess, -1);
    }

    if (direction === "later") {
      nextLower = addDays(currentGuess, 1);
    }

    const nextGuess =
      startOfDay(nextLower).getTime() === startOfDay(nextUpper).getTime()
        ? nextLower
        : randomDateBetween(nextLower, nextUpper, currentGuess);

    setLowerBound(nextLower);
    setUpperBound(nextUpper);
    setCurrentGuess(startOfDay(nextGuess));
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="border rounded-xl p-8 text-center space-y-6 w-[420px]">
        <h1 className="text-xl font-semibold">ENTER YOUR BIRTH DATE</h1>

        <div className="text-2xl font-bold">{formatDate(currentGuess)}</div>

        <div className="flex gap-3 justify-center">
          <Button onClick={() => chooseDirection("earlier")} disabled={complete}>
            Earlier
          </Button>

          <Button onClick={() => chooseDirection("later")} disabled={complete}>
            Later
          </Button>
        </div>

        <Button onClick={submitExactDate} disabled={complete}>
          That's my birthdate
        </Button>
      </div>
    </div>
  );
}
