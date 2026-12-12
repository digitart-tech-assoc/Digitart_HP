/** 立方体の 3 つの面（上・左・右）の塗り */
type Faces = { top: string; left: string; right: string };

/** 積み木の 1 段。points は SVG の座標で、上・左・右の面の順 */
const BLOCKS: { faces: Faces; top: string; left: string; right: string }[] = [
  {
    faces: { top: "fill-brand-200", left: "fill-brand-300", right: "fill-brand-400" },
    top: "130.8,176.4 196.8,209.4 130.8,242.4 64.8,209.4",
    left: "64.8,235.8 130.8,268.8 130.8,242.4 64.8,209.4",
    right: "196.8,235.8 130.8,268.8 130.8,242.4 196.8,209.4",
  },
  {
    faces: { top: "fill-brand-400", left: "fill-brand-600", right: "fill-brand-700" },
    top: "130.8,176.4 170.4,196.2 130.8,216.0 91.2,196.2",
    left: "91.2,209.4 130.8,229.2 130.8,216.0 91.2,196.2",
    right: "170.4,209.4 130.8,229.2 130.8,216.0 170.4,196.2",
  },
  {
    faces: { top: "fill-brand-300", left: "fill-brand-500", right: "fill-brand-700" },
    top: "293.6,68.6 346.4,95.0 293.6,121.4 240.8,95.0",
    left: "240.8,231.4 293.6,257.8 293.6,121.4 240.8,95.0",
    right: "346.4,231.4 293.6,257.8 293.6,121.4 346.4,95.0",
  },
  {
    faces: { top: "fill-brand-100", left: "fill-brand-200", right: "fill-brand-400" },
    top: "223.2,143.4 280.4,172.0 223.2,200.6 166.0,172.0",
    left: "166.0,273.2 223.2,301.8 223.2,200.6 166.0,172.0",
    right: "280.4,273.2 223.2,301.8 223.2,200.6 280.4,172.0",
  },
  {
    faces: { top: "fill-brand-500", left: "fill-brand-700", right: "fill-brand-800" },
    top: "214.4,103.8 258.4,125.8 214.4,147.8 170.4,125.8",
    left: "170.4,191.8 214.4,213.8 214.4,147.8 170.4,125.8",
    right: "258.4,191.8 214.4,213.8 214.4,147.8 258.4,125.8",
  },
];

/** 卒業後の進路を表す札 */
const LABELS = [
  { text: "Engineer", x: 279.6, y: 58, width: 84.8 },
  { text: "Consultant", x: 239.2, y: 147, width: 102 },
  { text: "Sagamihara", x: 30.8, y: 211.2, width: 102 },
];

/** 卒業生のセクションの積み木のイラスト（装飾） */
export function AlumniIllustration() {
  return (
    <svg
      viewBox="0 0 440 400"
      aria-hidden="true"
      className="block h-auto w-full max-w-[440px] font-sans"
    >
      <polygon points="210,150 386,238 210,326 34,238" className="fill-white/5" />
      {BLOCKS.map((block) => (
        <g key={block.top}>
          <polygon points={block.right} className={block.faces.right} />
          <polygon points={block.left} className={block.faces.left} />
          <polygon points={block.top} className={block.faces.top} />
        </g>
      ))}
      {LABELS.map((label) => (
        <g key={label.text}>
          <rect
            x={label.x}
            y={label.y}
            width={label.width}
            height={24}
            rx={12}
            className="fill-white"
          />
          <text
            x={label.x + 8}
            y={label.y + 17}
            fontSize={13}
            fontWeight={600}
            className="fill-brand-900"
          >
            {label.text}
          </text>
        </g>
      ))}
    </svg>
  );
}
