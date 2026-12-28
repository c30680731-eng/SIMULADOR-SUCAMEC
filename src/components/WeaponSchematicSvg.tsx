import type { KeyboardEvent } from 'react';
import type { WeaponPlatform } from '../types/exam';
import type { ManipulationZoneId } from '../data/manipulationProtocols';

export interface MechanicalState {
  safeDirection: boolean;
  feedCleared: boolean;
  actionOpen: boolean;
  chamberChecked: boolean;
  safetyEngaged: boolean;
}

interface WeaponSchematicSvgProps {
  platform: WeaponPlatform;
  mechanicalState: MechanicalState;
  guidedMode: boolean;
  expectedZoneId: ManipulationZoneId | null;
  lastErrorZoneId: ManipulationZoneId | null;
  completedZones: Set<ManipulationZoneId>;
  halted: boolean;
  onSelectZone: (zoneId: ManipulationZoneId) => void;
}

export function WeaponSchematicSvg({
  platform,
  mechanicalState,
  guidedMode,
  expectedZoneId,
  lastErrorZoneId,
  completedZones,
  halted,
  onSelectZone,
}: WeaponSchematicSvgProps) {
  const handleKey = (zoneId: ManipulationZoneId) => (e: KeyboardEvent<SVGGElement>) => {
    if (halted) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectZone(zoneId);
    }
  };

  const zoneAccent = (zoneId: ManipulationZoneId) => {
    const isError = lastErrorZoneId === zoneId;
    const isDone = completedZones.has(zoneId);
    const isExpected = guidedMode && expectedZoneId === zoneId && !halted;

    if (isError) {
      return {
        stroke: 'var(--err-solid)',
        fill: 'var(--err-bg)',
        badgeBg: 'var(--err-solid)',
        badgeFg: '#FFFFFF',
        text: 'var(--err-text)',
        active: true,
      };
    }
    if (isDone) {
      return {
        stroke: 'var(--ok-solid)',
        fill: 'var(--ok-bg)',
        badgeBg: 'var(--ok-solid)',
        badgeFg: '#FFFFFF',
        text: 'var(--ok-text)',
        active: true,
      };
    }
    if (isExpected) {
      return {
        stroke: 'var(--accent)',
        fill: 'var(--accent-soft)',
        badgeBg: 'var(--accent)',
        badgeFg: 'var(--accent-fg)',
        text: 'var(--accent-text)',
        active: true,
      };
    }
    return {
      stroke: 'var(--text-secondary)',
      fill: 'var(--bg-subtle)',
      badgeBg: 'var(--text-secondary)',
      badgeFg: 'var(--bg-surface)',
      text: 'var(--text-primary)',
      active: false,
    };
  };

  const interactiveClass = halted
    ? 'cursor-not-allowed opacity-90'
    : 'cursor-pointer transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none';

  const frameStroke = 'var(--border-strong)';
  const labelMuted = 'var(--text-muted)';
  const bodyFill = 'var(--bg-surface)';
  const bodyShade = 'var(--bg-subtle)';
  const bodyOutline = 'var(--text-primary)';

  if (platform === 'pistol') {
    const muzzle = zoneAccent('muzzle_safe');
    const mag = zoneAccent('magazine');
    const slide = zoneAccent('slide');
    const chamber = zoneAccent('chamber');
    const safety = zoneAccent('safety');
    const triggerErr = lastErrorZoneId === 'trigger_hazard';

    return (
      <svg
        viewBox="0 0 760 400"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Diagrama esquemático de pistola"
      >
        <g stroke={frameStroke} strokeWidth="1">
          <line x1="24" y1="364" x2="736" y2="364" />
          <line x1="24" y1="36" x2="736" y2="36" />
          <line x1="24" y1="36" x2="24" y2="54" />
          <line x1="736" y1="36" x2="736" y2="54" />
          <line x1="24" y1="346" x2="24" y2="364" />
          <line x1="736" y1="346" x2="736" y2="364" />
          <line x1="88" y1="126" x2="700" y2="126" strokeDasharray="6 5" opacity="0.6" />
        </g>

        <text x="36" y="27" fontSize="11" fill={labelMuted} fontFamily="IBM Plex Mono, monospace">
          PISTOLA · ESQUEMA DE SEGURIDAD
        </text>

        {/* Zone 1: Safe direction */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Orientar en dirección segura"
          onClick={() => !halted && onSelectZone('muzzle_safe')}
          onKeyDown={handleKey('muzzle_safe')}
          className={interactiveClass}
        >
          <rect
            x="556"
            y="84"
            width="162"
            height="86"
            rx="6"
            fill={muzzle.fill}
            stroke={muzzle.stroke}
            strokeWidth={muzzle.active ? 2 : 1.3}
            strokeDasharray={mechanicalState.safeDirection ? undefined : '5 4'}
          />
          <line x1="504" y1="126" x2="612" y2="126" stroke={muzzle.stroke} strokeWidth="2.5" />
          <polygon points="610,119 628,126 610,133" fill={muzzle.stroke} />
          <text
            x="637"
            y="108"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill={muzzle.text}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Sector seguro
          </text>
          <text
            x="637"
            y="153"
            textAnchor="middle"
            fontSize="10"
            fill={labelMuted}
            fontFamily="IBM Plex Mono, monospace"
          >
            {mechanicalState.safeDirection ? 'CONFIRMADO' : 'DIRECCIÓN'}
          </text>
          <circle cx="570" cy="98" r="10" fill={muzzle.badgeBg} />
          <text
            x="570"
            y="102"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={muzzle.badgeFg}
            fontFamily="IBM Plex Mono, monospace"
          >
            {completedZones.has('muzzle_safe') ? '✓' : 'A'}
          </text>
        </g>

        {/* Base Frame & Grip */}
        <g stroke={bodyOutline} strokeWidth="1.7" strokeLinejoin="round">
          <path
            d="M170 156 L474 156 L474 182 L314 182 L292 182 C272 182 260 198 250 220 L216 320 L146 312 L182 186 C172 178 164 166 154 156 Z"
            fill={bodyFill}
          />
          <path
            d="M188 206 L236 206 L204 306 L160 302 Z"
            fill={bodyShade}
            stroke={labelMuted}
            strokeWidth="1.1"
          />
          <path
            d="M276 182 L352 182 C360 182 364 188 362 198 L354 226 C350 236 340 242 326 242 L254 242 L250 234 L326 234 C336 234 344 228 346 220 L352 194 L276 194 Z"
            fill={bodyFill}
          />
          <rect x="456" y="113" width="42" height="24" rx="2" fill={bodyShade} />
          <path
            d="M174 156 C158 148 152 140 162 134 C172 128 184 134 190 144"
            fill={bodyShade}
          />
        </g>

        {/* Trigger Hazard Zone */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Disparador, no tocar"
          onClick={() => !halted && onSelectZone('trigger_hazard')}
          onKeyDown={handleKey('trigger_hazard')}
          className={interactiveClass}
        >
          <path
            d="M300 188 C302 206 296 220 284 229 L294 233 C308 222 314 206 312 188 Z"
            fill={triggerErr ? 'var(--err-solid)' : 'var(--err-bg)'}
            stroke="var(--err-solid)"
            strokeWidth={triggerErr ? 2.5 : 1.5}
          />
          <rect x="272" y="184" width="54" height="54" rx="4" fill="transparent" />
          <line
            x1="298"
            y1="242"
            x2="298"
            y2="274"
            stroke="var(--err-solid)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <text
            x="298"
            y="289"
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="var(--err-text)"
            fontFamily="IBM Plex Mono, monospace"
          >
            DISPARADOR (NO TOCAR)
          </text>
        </g>

        {/* Zone 2: Magazine */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Retirar cacerina"
          onClick={() => !halted && onSelectZone('magazine')}
          onKeyDown={handleKey('magazine')}
          className={interactiveClass}
        >
          {mechanicalState.feedCleared && (
            <path
              d="M150 314 L212 319 L210 330 L146 325 Z"
              fill="none"
              stroke="var(--ok-solid)"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
          )}
          <g
            style={{
              transform: mechanicalState.feedCleared
                ? 'translate(-12px, 32px)'
                : 'translate(0px, 0px)',
              transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <path
              d="M148 310 L214 316 L208 334 L142 327 Z"
              fill={mag.fill}
              stroke={mag.stroke}
              strokeWidth={mag.active ? 2 : 1.5}
            />
            {mechanicalState.feedCleared && (
              <path
                d="M174 268 L210 272 L202 314 L162 310 Z"
                fill="var(--ok-bg)"
                stroke="var(--ok-solid)"
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
            )}
          </g>
          <line x1="158" y1="322" x2="108" y2="322" stroke={mag.stroke} strokeWidth="1.2" />
          <text
            x="102"
            y="319"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill={mag.text}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Cacerina
          </text>
          <text
            x="102"
            y="333"
            textAnchor="end"
            fontSize="10"
            fill={labelMuted}
            fontFamily="IBM Plex Mono, monospace"
          >
            {mechanicalState.feedCleared ? 'RETIRADA' : 'CARGADOR'}
          </text>
          <circle cx="136" cy="316" r="10" fill={mag.badgeBg} />
          <text
            x="136"
            y="320"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={mag.badgeFg}
            fontFamily="IBM Plex Mono, monospace"
          >
            {completedZones.has('magazine') ? '✓' : 'B'}
          </text>
        </g>

        {/* Zone 3: Slide */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Retraer corredera"
          onClick={() => !halted && onSelectZone('slide')}
          onKeyDown={handleKey('slide')}
          className={interactiveClass}
        >
          <g
            style={{
              transform: mechanicalState.actionOpen ? 'translateX(-30px)' : 'translateX(0px)',
              transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <path
              d="M174 102 L486 102 L486 154 L174 154 Z"
              fill={slide.fill}
              stroke={slide.stroke}
              strokeWidth={slide.active ? 2 : 1.7}
            />
            {[194, 202, 210, 218, 226].map((x) => (
              <line
                key={x}
                x1={x}
                y1="108"
                x2={x}
                y2="148"
                stroke={labelMuted}
                strokeWidth="1.2"
              />
            ))}
            <rect x="464" y="92" width="12" height="10" fill={bodyOutline} />
            <rect x="184" y="92" width="18" height="10" fill={bodyOutline} />
            <rect x="272" y="148" width="26" height="9" rx="2" fill={slide.stroke} />
          </g>
          <line x1="406" y1="102" x2="406" y2="66" stroke={slide.stroke} strokeWidth="1.2" />
          <text
            x="414"
            y="61"
            fontSize="11"
            fontWeight="600"
            fill={slide.text}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Corredera
          </text>
          <text
            x="414"
            y="75"
            fontSize="10"
            fill={labelMuted}
            fontFamily="IBM Plex Mono, monospace"
          >
            {mechanicalState.actionOpen ? 'ABIERTA' : 'CERRADA'}
          </text>
          <circle cx="398" cy="68" r="10" fill={slide.badgeBg} />
          <text
            x="398"
            y="72"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={slide.badgeFg}
            fontFamily="IBM Plex Mono, monospace"
          >
            {completedZones.has('slide') ? '✓' : 'C'}
          </text>
        </g>

        {/* Zone 4: Chamber */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Inspeccionar recámara"
          onClick={() => !halted && onSelectZone('chamber')}
          onKeyDown={handleKey('chamber')}
          className={interactiveClass}
        >
          <rect
            x="294"
            y="108"
            width="86"
            height="34"
            rx="3"
            fill={mechanicalState.actionOpen ? bodyFill : chamber.fill}
            stroke={chamber.stroke}
            strokeWidth={chamber.active ? 2 : 1.5}
            strokeDasharray={mechanicalState.chamberChecked ? undefined : '4 3'}
          />
          {mechanicalState.chamberChecked && (
            <text
              x="337"
              y="129"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="var(--ok-text)"
              fontFamily="IBM Plex Mono, monospace"
            >
              VACÍA
            </text>
          )}
          <line x1="337" y1="108" x2="296" y2="68" stroke={chamber.stroke} strokeWidth="1.2" />
          <text
            x="280"
            y="61"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill={chamber.text}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Recámara
          </text>
          <text
            x="280"
            y="75"
            textAnchor="end"
            fontSize="10"
            fill={labelMuted}
            fontFamily="IBM Plex Mono, monospace"
          >
            {mechanicalState.chamberChecked ? 'DESPEJADA' : 'INSPECCIÓN'}
          </text>
          <circle cx="292" cy="68" r="10" fill={chamber.badgeBg} />
          <text
            x="292"
            y="72"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={chamber.badgeFg}
            fontFamily="IBM Plex Mono, monospace"
          >
            {completedZones.has('chamber') ? '✓' : 'D'}
          </text>
        </g>

        {/* Zone 5: Safety */}
        <g
          role="button"
          tabIndex={halted ? -1 : 0}
          aria-label="Aplicar seguro manual"
          onClick={() => !halted && onSelectZone('safety')}
          onKeyDown={handleKey('safety')}
          className={interactiveClass}
        >
          <rect
            x="170"
            y="148"
            width="42"
            height="24"
            rx="4"
            fill={safety.fill}
            stroke={safety.stroke}
            strokeWidth={safety.active ? 2 : 1.5}
          />
          <circle
            cx={mechanicalState.safetyEngaged ? 191 : 182}
            cy="160"
            r="5"
            fill={mechanicalState.safetyEngaged ? 'var(--ok-solid)' : labelMuted}
          />
          <line x1="170" y1="160" x2="108" y2="160" stroke={safety.stroke} strokeWidth="1.2" />
          <text
            x="102"
            y="157"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill={safety.text}
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Seguro
          </text>
          <text
            x="102"
            y="171"
            textAnchor="end"
            fontSize="10"
            fill={labelMuted}
            fontFamily="IBM Plex Mono, monospace"
          >
            {mechanicalState.safetyEngaged ? 'ACTIVO' : 'PRESENTACIÓN'}
          </text>
          <circle cx="122" cy="160" r="10" fill={safety.badgeBg} />
          <text
            x="122"
            y="164"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={safety.badgeFg}
            fontFamily="IBM Plex Mono, monospace"
          >
            {completedZones.has('safety') ? '✓' : 'E'}
          </text>
        </g>

        <text x="36" y="384" fontSize="10" fill={labelMuted} fontFamily="IBM Plex Mono, monospace">
          Haz clic en las zonas A–E en orden seguro. Evita el disparador.
        </text>
      </svg>
    );
  }

  // Shotgun schematic
  const muzzle = zoneAccent('muzzle_safe');
  const tube = zoneAccent('magazine_tube');
  const action = zoneAccent('action_slide');
  const chamber = zoneAccent('chamber');
  const safety = zoneAccent('safety');
  const triggerErr = lastErrorZoneId === 'trigger_hazard';

  return (
    <svg
      viewBox="0 0 760 400"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Diagrama esquemático de escopeta"
    >
      <g stroke={frameStroke} strokeWidth="1">
        <line x1="24" y1="364" x2="736" y2="364" />
        <line x1="24" y1="36" x2="736" y2="36" />
        <line x1="24" y1="36" x2="24" y2="54" />
        <line x1="736" y1="36" x2="736" y2="54" />
        <line x1="24" y1="346" x2="24" y2="364" />
        <line x1="736" y1="346" x2="736" y2="364" />
        <line x1="40" y1="158" x2="710" y2="158" strokeDasharray="6 5" opacity="0.6" />
      </g>

      <text x="36" y="27" fontSize="11" fill={labelMuted} fontFamily="IBM Plex Mono, monospace">
        ESCOPETA · ESQUEMA DE SEGURIDAD
      </text>

      {/* Stock & Frame */}
      <g stroke={bodyOutline} strokeWidth="1.7" strokeLinejoin="round">
        <path d="M36 184 L52 184 L52 294 L36 286 Z" fill={labelMuted} />
        <path d="M52 190 L196 174 L212 204 L182 232 L52 288 Z" fill={bodyShade} />
        <path d="M196 146 L372 146 L372 202 L206 202 L196 178 Z" fill={bodyFill} />
        <rect x="372" y="148" width="234" height="20" fill={bodyShade} />
        <circle cx="598" cy="144" r="3" fill={bodyOutline} />
        <rect x="556" y="146" width="12" height="44" rx="2" fill={bodyShade} />
        <path
          d="M214 202 L288 202 L282 234 C278 242 270 246 258 246 L220 246 L214 238 L258 238 C266 238 272 234 274 226 L278 210 L214 210 Z"
          fill={bodyFill}
        />
      </g>

      {/* Zone 1: Safe direction */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Orientar escopeta en dirección segura"
        onClick={() => !halted && onSelectZone('muzzle_safe')}
        onKeyDown={handleKey('muzzle_safe')}
        className={interactiveClass}
      >
        <rect
          x="616"
          y="112"
          width="116"
          height="92"
          rx="6"
          fill={muzzle.fill}
          stroke={muzzle.stroke}
          strokeWidth={muzzle.active ? 2 : 1.3}
          strokeDasharray={mechanicalState.safeDirection ? undefined : '5 4'}
        />
        <line x1="606" y1="158" x2="682" y2="158" stroke={muzzle.stroke} strokeWidth="2.5" />
        <polygon points="680,151 698,158 680,165" fill={muzzle.stroke} />
        <text
          x="674"
          y="134"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={muzzle.text}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Sector seguro
        </text>
        <text
          x="674"
          y="190"
          textAnchor="middle"
          fontSize="10"
          fill={labelMuted}
          fontFamily="IBM Plex Mono, monospace"
        >
          {mechanicalState.safeDirection ? 'CONFIRMADO' : 'DIRECCIÓN'}
        </text>
        <circle cx="630" cy="126" r="10" fill={muzzle.badgeBg} />
        <text
          x="630"
          y="130"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={muzzle.badgeFg}
          fontFamily="IBM Plex Mono, monospace"
        >
          {completedZones.has('muzzle_safe') ? '✓' : 'A'}
        </text>
      </g>

      {/* Trigger Hazard */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Disparador, no tocar"
        onClick={() => !halted && onSelectZone('trigger_hazard')}
        onKeyDown={handleKey('trigger_hazard')}
        className={interactiveClass}
      >
        <path
          d="M244 206 C246 218 242 229 232 236 L240 239 C252 230 256 218 254 206 Z"
          fill={triggerErr ? 'var(--err-solid)' : 'var(--err-bg)'}
          stroke="var(--err-solid)"
          strokeWidth={triggerErr ? 2.5 : 1.5}
        />
        <rect x="220" y="202" width="48" height="44" fill="transparent" />
        <line
          x1="244"
          y1="246"
          x2="244"
          y2="300"
          stroke="var(--err-solid)"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <text
          x="244"
          y="316"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="var(--err-text)"
          fontFamily="IBM Plex Mono, monospace"
        >
          DISPARADOR (NO TOCAR)
        </text>
      </g>

      {/* Zone 2: Tube Magazine */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Verificar tubo almacén"
        onClick={() => !halted && onSelectZone('magazine_tube')}
        onKeyDown={handleKey('magazine_tube')}
        className={interactiveClass}
      >
        <rect
          x="372"
          y="171"
          width="190"
          height="17"
          rx="2"
          fill={tube.fill}
          stroke={tube.stroke}
          strokeWidth={tube.active ? 2 : 1.5}
        />
        <rect
          x="294"
          y="194"
          width="66"
          height="11"
          rx="2"
          fill={mechanicalState.feedCleared ? 'var(--ok-bg)' : tube.fill}
          stroke={tube.stroke}
          strokeWidth="1.5"
        />
        {mechanicalState.feedCleared && (
          <text
            x="466"
            y="183"
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="var(--ok-text)"
            fontFamily="IBM Plex Mono, monospace"
          >
            VACÍO
          </text>
        )}
        <line x1="466" y1="188" x2="466" y2="262" stroke={tube.stroke} strokeWidth="1.2" />
        <line
          x1="328"
          y1="205"
          x2="328"
          y2="262"
          stroke={tube.stroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <line x1="328" y1="262" x2="466" y2="262" stroke={tube.stroke} strokeWidth="1.2" />
        <circle cx="466" cy="262" r="10" fill={tube.badgeBg} />
        <text
          x="466"
          y="266"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={tube.badgeFg}
          fontFamily="IBM Plex Mono, monospace"
        >
          {completedZones.has('magazine_tube') ? '✓' : 'B'}
        </text>
        <text
          x="484"
          y="259"
          fontSize="11"
          fontWeight="600"
          fill={tube.text}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Tubo almacén
        </text>
        <text
          x="484"
          y="273"
          fontSize="10"
          fill={labelMuted}
          fontFamily="IBM Plex Mono, monospace"
        >
          {mechanicalState.feedCleared ? 'VERIFICADO' : 'ALIMENTADOR'}
        </text>
      </g>

      {/* Zone 3: Action Slide */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Abrir acción"
        onClick={() => !halted && onSelectZone('action_slide')}
        onKeyDown={handleKey('action_slide')}
        className={interactiveClass}
      >
        <g
          style={{
            transform: mechanicalState.actionOpen ? 'translateX(-34px)' : 'translateX(0px)',
            transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect
            x="408"
            y="168"
            width="102"
            height="34"
            rx="5"
            fill={action.fill}
            stroke={action.stroke}
            strokeWidth={action.active ? 2 : 1.7}
          />
          {[424, 434, 444, 454, 464, 474, 484, 494].map((x) => (
            <line
              key={x}
              x1={x}
              y1="173"
              x2={x}
              y2="197"
              stroke={labelMuted}
              strokeWidth="1.2"
            />
          ))}
          <line x1="364" y1="184" x2="408" y2="184" stroke={action.stroke} strokeWidth="2.5" />
        </g>
        <line x1="458" y1="168" x2="458" y2="96" stroke={action.stroke} strokeWidth="1.2" />
        <circle cx="458" cy="96" r="10" fill={action.badgeBg} />
        <text
          x="458"
          y="100"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={action.badgeFg}
          fontFamily="IBM Plex Mono, monospace"
        >
          {completedZones.has('action_slide') ? '✓' : 'C'}
        </text>
        <text
          x="476"
          y="93"
          fontSize="11"
          fontWeight="600"
          fill={action.text}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Guardamano
        </text>
        <text
          x="476"
          y="107"
          fontSize="10"
          fill={labelMuted}
          fontFamily="IBM Plex Mono, monospace"
        >
          {mechanicalState.actionOpen ? 'ABIERTA' : 'ABRIR ACCIÓN'}
        </text>
      </g>

      {/* Zone 4: Chamber */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Inspeccionar recámara"
        onClick={() => !halted && onSelectZone('chamber')}
        onKeyDown={handleKey('chamber')}
        className={interactiveClass}
      >
        <rect
          x="278"
          y="153"
          width="82"
          height="28"
          rx="3"
          fill={mechanicalState.actionOpen ? bodyFill : chamber.fill}
          stroke={chamber.stroke}
          strokeWidth={chamber.active ? 2 : 1.5}
          strokeDasharray={mechanicalState.chamberChecked ? undefined : '4 3'}
        />
        {mechanicalState.chamberChecked && (
          <text
            x="319"
            y="171"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--ok-text)"
            fontFamily="IBM Plex Mono, monospace"
          >
            VACÍA
          </text>
        )}
        <line x1="319" y1="153" x2="319" y2="96" stroke={chamber.stroke} strokeWidth="1.2" />
        <circle cx="319" cy="96" r="10" fill={chamber.badgeBg} />
        <text
          x="319"
          y="100"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={chamber.badgeFg}
          fontFamily="IBM Plex Mono, monospace"
        >
          {completedZones.has('chamber') ? '✓' : 'D'}
        </text>
        <text
          x="302"
          y="93"
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          fill={chamber.text}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Recámara
        </text>
        <text
          x="302"
          y="107"
          textAnchor="end"
          fontSize="10"
          fill={labelMuted}
          fontFamily="IBM Plex Mono, monospace"
        >
          {mechanicalState.chamberChecked ? 'DESPEJADA' : 'INSPECCIÓN'}
        </text>
      </g>

      {/* Zone 5: Safety */}
      <g
        role="button"
        tabIndex={halted ? -1 : 0}
        aria-label="Aplicar seguro transversal"
        onClick={() => !halted && onSelectZone('safety')}
        onKeyDown={handleKey('safety')}
        className={interactiveClass}
      >
        <rect
          x="196"
          y="186"
          width="36"
          height="24"
          rx="4"
          fill={safety.fill}
          stroke={safety.stroke}
          strokeWidth={safety.active ? 2 : 1.5}
        />
        <circle
          cx="214"
          cy="198"
          r="5"
          fill={mechanicalState.safetyEngaged ? 'var(--ok-solid)' : labelMuted}
        />
        <line x1="196" y1="198" x2="146" y2="128" stroke={safety.stroke} strokeWidth="1.2" />
        <circle cx="146" cy="128" r="10" fill={safety.badgeBg} />
        <text
          x="146"
          y="132"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={safety.badgeFg}
          fontFamily="IBM Plex Mono, monospace"
        >
          {completedZones.has('safety') ? '✓' : 'E'}
        </text>
        <text
          x="128"
          y="125"
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          fill={safety.text}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Seguro
        </text>
        <text
          x="128"
          y="139"
          textAnchor="end"
          fontSize="10"
          fill={labelMuted}
          fontFamily="IBM Plex Mono, monospace"
        >
          {mechanicalState.safetyEngaged ? 'ACTIVO' : 'PRESENTACIÓN'}
        </text>
      </g>

      <text x="36" y="384" fontSize="10" fill={labelMuted} fontFamily="IBM Plex Mono, monospace">
        Haz clic en las zonas A–E en orden seguro. Evita el disparador.
      </text>
    </svg>
  );
}
