// '좋아하는 것' 항목별 일러스트 (사이트 팔레트로 직접 그린 SVG)
// 모두 장식용이므로 aria-hidden 처리하고, 항목 이름은 옆의 글자로 전달합니다.
import type { ReactNode } from "react";

const C = {
  mint: "#e0f2eb",
  peach: "#fbe3d6",
  teal: "#173d36",
  tealSoft: "#3a5d56",
  deep: "#2e7765",
  leaf: "#8fd3bd",
  ivory: "#faf8f2",
  coral: "#f2b8a0",
  tomato: "#ef8a70",
  sun: "#f4d58d",
  wood: "#c98b5e",
};

type Props = { className?: string };

function Frame({
  bg,
  className,
  children,
}: Props & { bg: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 240 180"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="240" height="180" rx="20" fill={bg} />
      {children}
    </svg>
  );
}

export function ClassicalMusic({ className }: Props) {
  return (
    <Frame bg={C.mint} className={className}>
      {/* 레코드판 */}
      <circle cx="100" cy="96" r="58" fill={C.teal} />
      <circle cx="100" cy="96" r="48" fill="none" stroke="#2f5a52" strokeWidth="1.5" />
      <circle cx="100" cy="96" r="38" fill="none" stroke="#2f5a52" strokeWidth="1.5" />
      <path d="M62 62 A50 50 0 0 1 96 47" fill="none" stroke="#4d7c72" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="96" r="18" fill={C.coral} />
      <circle cx="100" cy="96" r="3" fill={C.ivory} />
      {/* 잇단 8분음표 */}
      <ellipse cx="179" cy="122" rx="10" ry="7.5" transform="rotate(-20 179 122)" fill={C.deep} />
      <ellipse cx="209" cy="112" rx="10" ry="7.5" transform="rotate(-20 209 112)" fill={C.deep} />
      <line x1="188" y1="119" x2="188" y2="64" stroke={C.deep} strokeWidth="4" />
      <line x1="218" y1="109" x2="218" y2="54" stroke={C.deep} strokeWidth="4" />
      <line x1="186" y1="66" x2="220" y2="55" stroke={C.deep} strokeWidth="9" />
      {/* 작은 음표 */}
      <ellipse cx="38" cy="54" rx="7" ry="5.5" transform="rotate(-20 38 54)" fill={C.coral} />
      <line x1="44.5" y1="52" x2="44.5" y2="24" stroke={C.coral} strokeWidth="3" />
      <path d="M44.5 24 q11 5 7 18" fill="none" stroke={C.coral} strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

export function Movies({ className }: Props) {
  const stripes = [0, 1, 2, 3];
  return (
    <Frame bg={C.peach} className={className}>
      {/* 필름 릴 */}
      <path d="M188 98 q12 30 -8 56" fill="none" stroke={C.deep} strokeWidth="14" strokeLinecap="round" />
      <circle cx="188" cy="70" r="30" fill={C.deep} />
      {[
        [188, 54],
        [203.2, 65.1],
        [197.4, 82.9],
        [178.6, 82.9],
        [172.8, 65.1],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill={C.peach} />
      ))}
      <circle cx="188" cy="70" r="4" fill={C.peach} />
      {/* 슬레이트 몸통 */}
      <rect x="40" y="84" width="120" height="70" rx="6" fill={C.teal} />
      <rect x="54" y="102" width="64" height="5" rx="2.5" fill={C.mint} opacity="0.85" />
      <rect x="54" y="116" width="90" height="5" rx="2.5" fill={C.mint} opacity="0.85" />
      <rect x="54" y="130" width="46" height="5" rx="2.5" fill={C.mint} opacity="0.85" />
      {/* 아래 막대 */}
      <rect x="40" y="70" width="120" height="16" rx="3" fill={C.ivory} stroke={C.teal} strokeWidth="3" />
      {stripes.map((i) => (
        <polygon
          key={`b${i}`}
          points={`${52 + i * 28},71.5 ${66 + i * 28},71.5 ${58 + i * 28},84.5 ${44 + i * 28},84.5`}
          fill={C.teal}
        />
      ))}
      {/* 열린 위 막대 */}
      <g transform="rotate(-16 42 68)">
        <rect x="40" y="50" width="120" height="16" rx="3" fill={C.ivory} stroke={C.teal} strokeWidth="3" />
        {stripes.map((i) => (
          <polygon
            key={`t${i}`}
            points={`${52 + i * 28},51.5 ${66 + i * 28},51.5 ${58 + i * 28},64.5 ${44 + i * 28},64.5`}
            fill={C.teal}
          />
        ))}
      </g>
    </Frame>
  );
}

export function Art({ className }: Props) {
  return (
    <Frame bg={C.mint} className={className}>
      {/* 이젤 */}
      <line x1="92" y1="60" x2="70" y2="162" stroke={C.teal} strokeWidth="6" strokeLinecap="round" />
      <line x1="128" y1="60" x2="150" y2="162" stroke={C.teal} strokeWidth="6" strokeLinecap="round" />
      <line x1="110" y1="34" x2="110" y2="166" stroke={C.teal} strokeWidth="6" strokeLinecap="round" />
      {/* 캔버스 속 풍경 */}
      <rect x="64" y="40" width="92" height="72" rx="4" fill={C.ivory} stroke={C.teal} strokeWidth="4" />
      <circle cx="134" cy="62" r="9" fill={C.sun} />
      <path d="M68 108 Q92 74 116 96 T152 88 V108 Z" fill={C.leaf} />
      <path d="M68 108 Q98 90 130 108 Z" fill={C.deep} />
      <rect x="58" y="112" width="104" height="8" rx="3" fill={C.teal} />
      {/* 붓 */}
      <line x1="44" y1="152" x2="58" y2="102" stroke={C.wood} strokeWidth="5" strokeLinecap="round" />
      <path d="M40 150 l8 3 l-6 12 z" fill={C.teal} />
      {/* 팔레트 */}
      <ellipse cx="192" cy="130" rx="34" ry="26" fill="#f7ebd3" stroke={C.teal} strokeWidth="3" />
      <circle cx="206" cy="142" r="6" fill={C.mint} stroke={C.teal} strokeWidth="3" />
      <circle cx="176" cy="120" r="6" fill={C.coral} />
      <circle cx="193" cy="113" r="6" fill={C.sun} />
      <circle cx="210" cy="122" r="6" fill={C.deep} />
      <circle cx="176" cy="138" r="6" fill={C.leaf} />
    </Frame>
  );
}

export function WeightTraining({ className }: Props) {
  return (
    <Frame bg={C.peach} className={className}>
      {/* 덤벨 */}
      <rect x="60" y="66" width="120" height="8" rx="4" fill={C.tealSoft} />
      <rect x="40" y="48" width="14" height="44" rx="5" fill={C.teal} />
      <rect x="56" y="40" width="16" height="60" rx="5" fill={C.teal} />
      <rect x="168" y="40" width="16" height="60" rx="5" fill={C.teal} />
      <rect x="186" y="48" width="14" height="44" rx="5" fill={C.teal} />
      <rect x="100" y="64" width="40" height="12" rx="6" fill={C.deep} />
      {/* 케틀벨 */}
      <path d="M90 134 A18 18 0 0 1 126 134" fill="none" stroke={C.teal} strokeWidth="8" strokeLinecap="round" />
      <circle cx="108" cy="146" r="22" fill={C.deep} />
      <path d="M96 138 a14 14 0 0 1 10 -8" fill="none" stroke={C.leaf} strokeWidth="3" strokeLinecap="round" />
      {/* 물병 */}
      <rect x="160" y="112" width="26" height="52" rx="8" fill={C.leaf} />
      <rect x="166" y="104" width="14" height="10" rx="3" fill={C.teal} />
      <rect x="160" y="132" width="26" height="12" fill={C.ivory} />
    </Frame>
  );
}

export function Yoga({ className }: Props) {
  return (
    <Frame bg={C.mint} className={className}>
      <circle cx="48" cy="44" r="14" fill={C.sun} />
      {/* 나뭇잎 */}
      <path d="M200 30 q-4 22 -18 34" fill="none" stroke={C.deep} strokeWidth="3" strokeLinecap="round" />
      <path d="M198 40 q18 -6 22 8 q-16 8 -22 -8 z" fill={C.deep} />
      <path d="M190 54 q-18 -2 -20 12 q16 4 20 -12 z" fill={C.leaf} />
      {/* 매트와 말린 끝 */}
      <rect x="28" y="140" width="166" height="14" rx="4" fill={C.leaf} />
      <circle cx="198" cy="136" r="20" fill={C.deep} />
      <circle cx="198" cy="136" r="12" fill="none" stroke={C.leaf} strokeWidth="3" />
      <circle cx="198" cy="136" r="4" fill={C.leaf} />
      {/* 명상하는 사람 */}
      <circle cx="104" cy="56" r="12" fill={C.teal} />
      <line x1="104" y1="74" x2="104" y2="108" stroke={C.teal} strokeWidth="14" strokeLinecap="round" />
      <path d="M104 82 Q82 92 76 112" fill="none" stroke={C.teal} strokeWidth="7" strokeLinecap="round" />
      <path d="M104 82 Q126 92 132 112" fill="none" stroke={C.teal} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="104" cy="126" rx="42" ry="11" fill={C.teal} />
      <circle cx="76" cy="114" r="4.5" fill={C.coral} />
      <circle cx="132" cy="114" r="4.5" fill={C.coral} />
    </Frame>
  );
}

export function HealthyFood({ className }: Props) {
  return (
    <Frame bg={C.peach} className={className}>
      {/* 그릇 위 재료 */}
      <ellipse cx="80" cy="92" rx="24" ry="10" transform="rotate(-25 80 92)" fill={C.leaf} />
      <ellipse cx="114" cy="84" rx="24" ry="10" transform="rotate(18 114 84)" fill={C.deep} />
      <ellipse cx="156" cy="86" rx="21" ry="15" fill="#cfe5a0" stroke={C.deep} strokeWidth="3" />
      <circle cx="156" cy="88" r="6.5" fill="#a9724b" />
      <circle cx="104" cy="96" r="10" fill={C.tomato} />
      <circle cx="129" cy="98" r="9" fill={C.tomato} />
      <path d="M101 87 l3 4 l3 -4" fill="none" stroke={C.deep} strokeWidth="2" strokeLinecap="round" />
      {/* 그릇 */}
      <path d="M46 100 H194 A74 52 0 0 1 46 100 Z" fill={C.ivory} stroke={C.teal} strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 118 H178" stroke={C.leaf} strokeWidth="5" strokeLinecap="round" />
      <rect x="98" y="150" width="44" height="8" rx="4" fill={C.teal} />
      {/* 포크 */}
      <line x1="214" y1="74" x2="214" y2="160" stroke={C.tealSoft} strokeWidth="5" strokeLinecap="round" />
      <path d="M206 44 V66 q8 10 16 0 V44" fill="none" stroke={C.tealSoft} strokeWidth="4" strokeLinecap="round" />
      <line x1="214" y1="44" x2="214" y2="66" stroke={C.tealSoft} strokeWidth="4" strokeLinecap="round" />
    </Frame>
  );
}
