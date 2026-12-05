import { SAFETY_RULES } from "@/lib/deck";
import { AlertTriangle } from "lucide-react";

export function SafetyPanel() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {SAFETY_RULES.map((rule) => (
        <article key={rule.title} className="rounded-lg bg-surface p-5 shadow-[var(--shadow-border)]">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold tracking-wide text-fg">
            <AlertTriangle className="size-4 text-danger" />
            {rule.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted">{rule.body}</p>
        </article>
      ))}
      <article className="rounded-lg bg-danger/10 p-5 md:col-span-2">
        <h3 className="font-display text-lg font-semibold tracking-wide text-danger">
          First power-on is a procedure, not a moment
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-fg/90">
          <li>Switch off. Pi and screen USB-C unplugged. Meter ready.</li>
          <li>Alarm on the balance lead, set to 3.5 V per cell. Check it reads all three cells.</li>
          <li>Mate EC5. Switch on. Meter the DROK screw terminals. They must read 5.10–5.15 V. Switch off.</li>
          <li>Land the Pi USB-C on the buck and the PD converter USB-C on the screen. Lid open. Pack in the bag. Switch on.</li>
          <li>Confirm the hub enumerates, the panel lights, the cooler spins.</li>
          <li>If anything smells, sags below 5.0 V, the alarm beeps, or the SoC passes 85 °C, shut down and switch off.</li>
          <li>To finish: shut down from the OS, wait for the green LED to stop, then flip the switch.</li>
        </ol>
      </article>
    </div>
  );
}
