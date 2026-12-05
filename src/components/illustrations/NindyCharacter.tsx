import { C, line } from "./palette";

export type CharacterPose = "idle" | "walk" | "celebrate";

interface NindyCharacterProps {
  pose?: CharacterPose;
  facing?: "left" | "right";
  className?: string;
  title?: string;
}

/** Animated storybook avatar for Prashant. */
export function NindyCharacter({ pose, facing = "right", className = "", title }: NindyCharacterProps) {
  return (
    <div data-pose={pose} className={className} style={facing === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <svg
        viewBox="0 0 120 270"
        className="nindy block h-full w-full overflow-visible"
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <ellipse cx="60" cy="263" rx="30" ry="5" fill={C.ink} opacity="0.14" />
        <g className="part whole" style={{ transformOrigin: "60px 262px" }}>
          <g className="part hair-back" style={{ transformOrigin: "60px 40px" }}>
            <path d="M35 54 Q30 29 48 23 Q73 15 87 34 Q94 47 85 68 L80 48 Q65 43 51 47 L40 62Z" fill={C.hair} {...line} />
            <path d="M42 39 Q56 22 74 29" fill="none" stroke={C.hairLight} strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className="part leg-back" style={{ transformOrigin: "54px 150px" }}>
            <rect x="45" y="148" width="19" height="100" rx="8" fill={C.denimDeep} {...line} />
            <path d="M44 246 h20 c8 0 12 5 12 10 v3 H44Z" fill={C.cream} {...line} />
          </g>
          <g className="part leg-front" style={{ transformOrigin: "67px 150px" }}>
            <rect x="58" y="148" width="20" height="100" rx="8" fill={C.denim} {...line} />
            <path d="M57 246 h21 c8 0 12 5 12 10 v3 H57Z" fill={C.white} {...line} />
            <path d="M60 256 h27" stroke={C.tealDeep} strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="part upper" style={{ transformOrigin: "60px 150px" }}>
            <g className="part arm-back" style={{ transformOrigin: "46px 101px" }}>
              <rect x="38" y="98" width="14" height="49" rx="7" fill={C.lilacDeep} {...line} />
              <circle cx="45" cy="150" r="6.5" fill={C.skin} {...line} />
            </g>
            <rect x="42" y="141" width="36" height="14" rx="5" fill={C.denim} {...line} />
            <path d="M44 96 Q60 90 76 96 L80 147 Q60 152 40 147Z" fill={C.cream} {...line} />
            <path d="M44 96 Q38 121 39 151 L52 153 L55 101 Q50 96 44 96Z" fill={C.teal} {...line} />
            <path d="M76 96 Q82 121 81 151 L68 153 L65 101 Q70 96 76 96Z" fill={C.teal} {...line} />
            <path d="M60 96 v54" stroke={C.tealDeep} strokeWidth="2" />
            <circle cx="64" cy="116" r="1.7" fill={C.cream} />
            <circle cx="64" cy="132" r="1.7" fill={C.cream} />
            <g className="part head" style={{ transformOrigin: "60px 90px" }}>
              <rect x="54.5" y="74" width="11" height="22" rx="4" fill={C.skinShade} {...line} />
              <ellipse cx="61" cy="55" rx="24" ry="25" fill={C.skin} {...line} />
              <path d="M37 52 Q33 29 51 25 Q73 19 84 38 L86 54 Q78 44 67 41 Q54 47 43 43Z" fill={C.hair} {...line} />
              <path d="M39 47 Q35 62 40 76" fill="none" stroke={C.hair} strokeWidth="5" strokeLinecap="round" />
              <path d="M82 43 Q88 57 82 72" fill="none" stroke={C.hair} strokeWidth="5" strokeLinecap="round" />
              <path d="M47 48 L56 47" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
              <path d="M67 47 L76 48" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
              <g className="eyes">
                <ellipse cx="53.5" cy="57" rx="3.2" ry="4.2" fill={C.ink} />
                <ellipse cx="71" cy="57" rx="3.2" ry="4.2" fill={C.ink} />
                <circle cx="54.6" cy="55.5" r="1.1" fill={C.white} />
                <circle cx="72.1" cy="55.5" r="1.1" fill={C.white} />
              </g>
              <ellipse cx="47.5" cy="65" rx="4" ry="2" fill={C.blush} opacity="0.5" />
              <ellipse cx="77" cy="65" rx="4" ry="2" fill={C.blush} opacity="0.5" />
              <path d="M63 60 q1.5 3 -0.5 4" fill="none" stroke={C.skinShade} strokeWidth="1.6" strokeLinecap="round" />
              <path d="M57.5 68.5 Q62.5 73 67.5 68.5" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <g className="part arm-front" style={{ transformOrigin: "75px 101px" }}>
              <rect x="68" y="98" width="14" height="49" rx="7" fill={C.teal} {...line} />
              <path d="M68 136 h14" stroke={C.tealDeep} strokeWidth="2" />
              <circle cx="75" cy="150" r="6.5" fill={C.skin} {...line} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

/** A small friend character for the opening story. */
export function FriendCharacter({ color = C.peach, className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 70 130" className={className} aria-hidden="true">
      <ellipse cx="35" cy="125" rx="20" ry="4" fill={C.ink} opacity="0.12" />
      <path d="M16 124 Q12 82 35 76 Q58 82 54 124Z" fill={color} {...line} />
      <circle cx="35" cy="52" r="24" fill={C.skin} {...line} />
      <path d="M12 50 Q14 26 35 26 Q58 26 58 50 Q48 38 35 40 Q22 38 12 50Z" fill={C.hairLight} {...line} />
      <circle cx="27" cy="48" r="3" fill={C.ink} />
      <circle cx="44" cy="48" r="3" fill={C.ink} />
      <ellipse cx="22" cy="60" rx="4" ry="2.2" fill={C.blush} opacity="0.6" />
      <ellipse cx="49" cy="60" rx="4" ry="2.2" fill={C.blush} opacity="0.6" />
      <ellipse cx="35.5" cy="63" rx="3" ry="3.6" fill={C.ink} opacity="0.85" />
    </svg>
  );
}

/** Devanshi’s original storybook look, using the same animated pose classes as Prashant. */
export function GirlCharacter({ pose, facing = "right", className = "", title }: NindyCharacterProps) {
  return (
    <div data-pose={pose} className={className} style={facing === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <svg
        viewBox="0 0 120 270"
        className="nindy block h-full w-full overflow-visible"
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <ellipse cx="60" cy="263" rx="30" ry="5" fill={C.ink} opacity="0.14" />
        <g className="part whole" style={{ transformOrigin: "60px 262px" }}>
          <g className="part hair-back" style={{ transformOrigin: "60px 40px" }}>
            <path d="M33 52 Q26 98 38 130 Q60 138 82 130 Q94 98 87 52 Q86 22 60 22 Q34 22 33 52Z" fill={C.hair} {...line} />
            <path d="M44 100 Q42 116 46 126" fill="none" stroke={C.hairLight} strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className="part leg-back" style={{ transformOrigin: "54px 150px" }}>
            <rect x="45" y="144" width="19" height="104" rx="8" fill={C.denimDeep} {...line} />
            <path d="M44 246 h19 c8 0 13 5 13 10 v3 H44Z" fill={C.cream} {...line} />
          </g>
          <g className="part leg-front" style={{ transformOrigin: "67px 150px" }}>
            <rect x="57" y="144" width="20" height="104" rx="8" fill={C.denim} {...line} />
            <path d="M57 246 h20 c8 0 13 5 13 10 v3 H57Z" fill={C.white} {...line} />
            <path d="M60 256 h26" stroke={C.lilacDeep} strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="part upper" style={{ transformOrigin: "60px 150px" }}>
            <g className="part arm-back" style={{ transformOrigin: "46px 101px" }}>
              <rect x="38" y="96" width="14" height="50" rx="7" fill={C.lilacDeep} {...line} />
              <circle cx="45" cy="149" r="6.5" fill={C.skin} {...line} />
            </g>
            <rect x="42" y="140" width="36" height="14" rx="5" fill={C.denim} {...line} />
            <path d="M44 95 Q60 89 76 95 L79 146 Q60 151 41 146Z" fill={C.cream} {...line} />
            <path d="M44 95 Q38 120 39 150 L52 152 L55 100 Q50 95 44 95Z" fill={C.lilac} {...line} />
            <path d="M76 95 Q82 120 81 150 L68 152 L65 100 Q70 95 76 95Z" fill={C.lilac} {...line} />
            <circle cx="53" cy="118" r="1.6" fill={C.ink} />
            <circle cx="53" cy="132" r="1.6" fill={C.ink} />
            <path d="M54 96 Q60 106 66 96" fill="none" stroke={C.goldDeep} strokeWidth="1.5" />
            <circle cx="60" cy="104" r="2.4" fill={C.gold} stroke={C.goldDeep} strokeWidth="1" />
            <g className="part head" style={{ transformOrigin: "60px 90px" }}>
              <rect x="54.5" y="74" width="11" height="22" rx="4" fill={C.skinShade} {...line} />
              <ellipse cx="61" cy="55" rx="24" ry="25" fill={C.skin} {...line} />
              <path d="M36 56 Q33 27 61 26 Q89 27 86 58 Q80 41 67 39 Q58 46 45 43 Q38 48 36 56Z" fill={C.hair} {...line} />
              <path d="M37 50 Q31 80 38 106 L47 102 Q41 80 43 58Z" fill={C.hair} {...line} />
              <path d="M85 50 Q91 80 84 106 L76 102 Q81 80 80 58Z" fill={C.hair} {...line} />
              <path d="M52 33 Q60 30 70 32" fill="none" stroke={C.hairLight} strokeWidth="2.5" strokeLinecap="round" />
              <rect x="73" y="34" width="11" height="5" rx="2.5" transform="rotate(28 78 36)" fill={C.gold} stroke={C.goldDeep} strokeWidth="1.5" />
              <path d="M49 48.5 L57 47.5" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
              <path d="M67 47.5 L75 48.5" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
              <g className="eyes">
                <ellipse cx="53.5" cy="57" rx="3.2" ry="4.2" fill={C.ink} />
                <ellipse cx="71" cy="57" rx="3.2" ry="4.2" fill={C.ink} />
                <circle cx="54.6" cy="55.5" r="1.1" fill={C.white} />
                <circle cx="72.1" cy="55.5" r="1.1" fill={C.white} />
              </g>
              <ellipse cx="47.5" cy="65" rx="4.6" ry="2.6" fill={C.blush} opacity="0.7" />
              <ellipse cx="77" cy="65" rx="4.6" ry="2.6" fill={C.blush} opacity="0.7" />
              <path d="M63 60 q1.5 3 -0.5 4" fill="none" stroke={C.skinShade} strokeWidth="1.6" strokeLinecap="round" />
              <path d="M57.5 68.5 Q62.5 73 67.5 68.5" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <g className="part arm-front" style={{ transformOrigin: "75px 101px" }}>
              <rect x="68" y="96" width="14" height="50" rx="7" fill={C.lilac} {...line} />
              <path d="M68 136 h14" stroke={C.lilacDeep} strokeWidth="2" />
              <circle cx="75" cy="149" r="6.5" fill={C.skin} {...line} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
