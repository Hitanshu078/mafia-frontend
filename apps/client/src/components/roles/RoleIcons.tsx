/**
 * Original comic-noir role silhouettes.
 *
 * Authored from scratch per DESIGN.md §Role Identity: "bold silhouettes,
 * high-contrast frames, sharp panel borders, kinetic lighting" and
 * "Do use original comic-noir silhouettes and icon frames."
 *
 * Constraints these satisfy:
 *  - No IP. Geometric primitives only — nothing traced, referenced, or generated.
 *  - No external assets. Inline SVG; no CDN, no data-URI, no font ligatures.
 *  - `currentColor` throughout, so the token on the parent drives the fill.
 *  - No gore, no skulls (DESIGN.md bans both explicitly).
 *  - Single shared viewBox + stroke weight so the four read as one set.
 */

type RoleIconProps = { className?: string }

const VB = "0 0 200 240"

/**
 * THE MARK — Mafia.
 * Fedora and coat, face left as void. A crosshair ring sits behind the head:
 * the mafia is both the one who marks and the one who gets marked.
 * Deliberately NOT a cowl — no ears, no cape, no mask.
 */
export function MarkIcon({ className }: RoleIconProps) {
  return (
    <svg viewBox={VB} className={className} fill="none" aria-hidden="true">
      {/* crosshair ring */}
      <circle cx="100" cy="86" r="52" stroke="currentColor" strokeWidth="1.5" opacity="0.28" />
      <path d="M100 24v18M100 130v18M38 86h18M144 86h18" stroke="currentColor" strokeWidth="1.5" opacity="0.28" />

      {/* hat brim */}
      <path d="M44 92c0-5 25-9 56-9s56 4 56 9-25 10-56 10-56-5-56-10z" fill="currentColor" />
      {/* hat crown, with the dent */}
      <path d="M66 90V64c0-13 15-22 34-22s34 9 34 22v26c-10-4-21-6-34-6s-24 2-34 6z" fill="currentColor" />
      <path d="M84 46c8 6 24 6 32 0" stroke="currentColor" strokeWidth="2" opacity="0.35" />

      {/* shoulders / coat */}
      <path d="M100 104c-9 0-17 3-24 8l-34 20c-8 5-13 13-13 22v46h142v-46c0-9-5-17-13-22l-34-20c-7-5-15-8-24-8z" fill="currentColor" />
      {/* lapel V — negative space, cut back to the card */}
      <path d="M100 112l-16 34 16 54 16-54-16-34z" fill="var(--color-surface-deep)" />
      {/* collar edges */}
      <path d="M76 116l24 30M124 116l-24 30" stroke="var(--color-surface-deep)" strokeWidth="2" opacity="0.6" />
    </svg>
  )
}

/**
 * THE SHIELD — Doctor.
 * A shield with a pulse line crossing it. Clinical double rim per
 * "cyan clinical rim light". Not a red cross (that mark is protected
 * under the Geneva Conventions and is not ours to use).
 */
export function ShieldIcon({ className }: RoleIconProps) {
  return (
    <svg viewBox={VB} className={className} fill="none" aria-hidden="true">
      {/* outer clinical rim */}
      <path d="M100 26l62 24v66c0 44-27 76-62 92-35-16-62-48-62-92V50l62-24z" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      {/* shield body */}
      <path d="M100 40l50 19v55c0 36-22 62-50 76-28-14-50-40-50-76V59l50-19z" fill="currentColor" opacity="0.16" />
      <path d="M100 40l50 19v55c0 36-22 62-50 76-28-14-50-40-50-76V59l50-19z" stroke="currentColor" strokeWidth="2.5" />
      {/* pulse line — the save */}
      <path d="M56 116h20l10-22 14 46 12-30 8 6h24" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter" />
      {/* inner frame notch */}
      <path d="M100 40v152" stroke="currentColor" strokeWidth="1" opacity="0.18" />
    </svg>
  )
}

/**
 * THE BEAM — Detective.
 * A hard cone of light from a lens, scan lines inside it, one figure
 * caught at the base. Interrogation-room geometry.
 */
export function BeamIcon({ className }: RoleIconProps) {
  return (
    <svg viewBox={VB} className={className} fill="none" aria-hidden="true">
      {/* lamp housing */}
      <path d="M78 24h44v20H78z" fill="currentColor" />
      <path d="M74 44h52l8 14H66l8-14z" fill="currentColor" />

      {/* the beam */}
      <path d="M66 58h68l38 128H28L66 58z" fill="currentColor" opacity="0.1" />
      <path d="M66 58L28 186M134 58l38 128" stroke="currentColor" strokeWidth="2" />
      {/* scan lines */}
      <path d="M60 78h80M52 106h96M44 134h112M36 162h128" stroke="currentColor" strokeWidth="1" opacity="0.22" />

      {/* the subject, caught in it */}
      <circle cx="100" cy="140" r="15" fill="currentColor" />
      <path d="M100 160c-15 0-27 10-30 26h60c-3-16-15-26-30-26z" fill="currentColor" />

      {/* floor line */}
      <path d="M20 186h160" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  )
}

/**
 * THE WITNESS — Villager.
 * A window, mullions, a figure behind it watching. No weapon, no action,
 * no CTA energy — DESIGN.md: "quiet desaturated blue-grey witness panel."
 */
export function WitnessIcon({ className }: RoleIconProps) {
  return (
    <svg viewBox={VB} className={className} fill="none" aria-hidden="true">
      {/* window frame */}
      <rect x="38" y="30" width="124" height="164" stroke="currentColor" strokeWidth="3" />
      <rect x="30" y="22" width="140" height="12" fill="currentColor" opacity="0.5" />
      {/* mullions */}
      <path d="M100 30v164M38 112h124" stroke="currentColor" strokeWidth="2.5" />
      {/* glass */}
      <rect x="38" y="30" width="124" height="164" fill="currentColor" opacity="0.06" />

      {/* the witness, behind the glass */}
      <circle cx="100" cy="98" r="17" fill="currentColor" opacity="0.85" />
      <path d="M100 122c-18 0-32 12-36 32h72c-4-20-18-32-36-32z" fill="currentColor" opacity="0.85" />

      {/* light spill across the pane */}
      <path d="M46 186l52-52M76 190l60-60" stroke="currentColor" strokeWidth="1.5" opacity="0.2" />
      {/* sill */}
      <path d="M28 194h144" stroke="currentColor" strokeWidth="4" />
    </svg>
  )
}

export const roleIcons = {
  mafia: MarkIcon,
  doctor: ShieldIcon,
  detective: BeamIcon,
  villager: WitnessIcon,
} as const
