import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getGreeting(hour: number): string {
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function StudyDeskWidget() {
  const [now, setNow] = useState(() => new Date());
  const [viewMonthOffset, setViewMonthOffset] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const greeting = getGreeting(now.getHours());

  const fullDateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now),
    [now.toDateString()]
  );

  // Calendar grid for the currently viewed month (Monday-first)
  const calendar = useMemo(() => {
    const target = new Date(now.getFullYear(), now.getMonth() + viewMonthOffset, 1);
    const year = target.getFullYear();
    const month = target.getMonth();

    const monthTitle = new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
    }).format(target);

    // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const firstWeekday = (target.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; isToday: boolean }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday =
        d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
      cells.push({ day: d, isToday });
    }

    return { monthTitle, cells };
  }, [now.getFullYear(), now.getMonth(), now.getDate(), viewMonthOffset]);

  return (
    <div
      aria-label="Jam digital dan kalender bulan ini"
      className="mt-8 rounded-xl border border-sd-line bg-sd-bg p-5"
    >
      {/* Top Row: Greeting + Live Digital Clock */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sd-line pb-4">
        <div>
          <p className="text-xs font-medium text-sd-accent">{greeting}</p>
          <p className="mt-0.5 text-xs text-sd-muted capitalize">{fullDateLabel}</p>
        </div>
        <div
          aria-live="off"
          className="font-mono text-2xl font-medium tracking-tight text-sd-ink tabular-nums"
        >
          <span>{hours}</span>
          <span className="text-sd-accent">:</span>
          <span>{minutes}</span>
          <span className="text-sd-subtle text-base">:{seconds}</span>
        </div>
      </div>

      {/* Bottom: Mini Monthly Calendar */}
      <div className="mt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-display text-sm font-bold text-sd-ink capitalize">
            {calendar.monthTitle}
          </p>
          <div className="flex items-center gap-1">
            {viewMonthOffset !== 0 && (
              <button
                type="button"
                onClick={() => setViewMonthOffset(0)}
                className="mr-1 rounded px-2 py-1 text-[11px] font-semibold text-sd-accent hover:bg-sd-surface"
              >
                Hari ini
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMonthOffset((v) => v - 1)}
              aria-label="Bulan sebelumnya"
              className="flex h-7 w-7 items-center justify-center rounded border border-sd-line text-sd-muted hover:border-sd-control hover:text-sd-ink"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMonthOffset((v) => v + 1)}
              aria-label="Bulan berikutnya"
              className="flex h-7 w-7 items-center justify-center rounded border border-sd-line text-sd-muted hover:border-sd-control hover:text-sd-ink"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {DAY_LABELS.map((label) => (
            <span
              key={label}
              className="py-1 font-mono text-[10px] font-medium text-sd-subtle"
            >
              {label}
            </span>
          ))}

          {calendar.cells.map((cell, idx) =>
            cell.day === null ? (
              <span key={`empty-${idx}`} className="h-7" aria-hidden="true" />
            ) : (
              <span
                key={`day-${cell.day}`}
                aria-current={cell.isToday ? 'date' : undefined}
                className={`flex h-7 items-center justify-center rounded font-mono text-xs tabular-nums ${
                  cell.isToday
                    ? 'bg-sd-accent font-bold text-sd-accent-ink'
                    : 'text-sd-muted'
                }`}
              >
                {cell.day}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
