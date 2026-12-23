import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { boxFaces, polygon, project, type Point3 } from "@/components/contracts/iso";

const SLAB = 130;
const SLAB_HEIGHT = 14;
const STEP = 192;
const LIFT = 12;
const spring = { type: "spring", stiffness: 170, damping: 24 } as const;

function Box({ at, size, active }: { at: Point3; size: Point3; active: boolean }) {
  const faces = boxFaces(at, size);
  const edge = active ? "stroke-accent" : "stroke-[#c3c8d1]";
  return (
    <g className={`transition-colors duration-300 ${edge}`} strokeLinejoin="round">
      <polygon points={faces.left} className={active ? "fill-[#b9cbf9]" : "fill-[#eef0f3]"} />
      <polygon points={faces.right} className={active ? "fill-[#8eabf4]" : "fill-[#e0e3e8]"} />
      <polygon points={faces.top} className={active ? "fill-accent-soft" : "fill-white"} />
    </g>
  );
}

/** A coin lying flat. A circle on the ground projects to an ellipse √3 times as wide as tall. */
function Coin({ at, active }: { at: Point3; active: boolean }) {
  const [cx, cy] = project(at);
  const rx = 39;
  const ry = 22.5;
  const height = 9;
  return (
    <g className={active ? "stroke-accent" : "stroke-[#c3c8d1]"}>
      <path
        d={`M${cx - rx} ${cy - height}v${height}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-height}z`}
        className={active ? "fill-[#a5bcf7]" : "fill-[#e7e9ed]"}
      />
      <ellipse
        cx={cx}
        cy={cy - height}
        rx={rx}
        ry={ry}
        className={active ? "fill-accent-soft" : "fill-white"}
      />
    </g>
  );
}

function Wallet({ active }: { active: boolean }) {
  return (
    <>
      <Box at={[28, 34, SLAB_HEIGHT]} size={[74, 62, 18]} active={active} />
      <Box at={[78, 53, SLAB_HEIGHT + 18]} size={[24, 24, 6]} active={active} />
    </>
  );
}

function Gates({ active }: { active: boolean }) {
  return [34, 82].map((x) => (
    <g key={x}>
      <Box at={[x, 26, SLAB_HEIGHT]} size={[10, 10, 36]} active={active} />
      <Box at={[x, 94, SLAB_HEIGHT]} size={[10, 10, 36]} active={active} />
      <Box at={[x, 26, SLAB_HEIGHT + 36]} size={[10, 78, 7]} active={active} />
    </g>
  ));
}

function Coins({ active }: { active: boolean }) {
  return [0, 1, 2].map((level) => (
    <Coin key={level} at={[65, 65, SLAB_HEIGHT + level * 11]} active={active} />
  ));
}

const BLOCK_HEIGHTS = [
  [34, 24, 16],
  [24, 30, 10],
  [14, 10, 20],
];

function Blocks({ active }: { active: boolean }) {
  return BLOCK_HEIGHTS.flatMap((row, x) =>
    row.map((height, y) => (
      <Box
        key={`${x}-${y}`}
        at={[20 + x * 32, 20 + y * 32, SLAB_HEIGHT]}
        size={[26, 26, height]}
        active={active}
      />
    )),
  );
}

const QR = ["1110101", "1010011", "1110100", "0001011", "1110110", "1010001", "1110101"];

function QrPlate({ active }: { active: boolean }) {
  const z = SLAB_HEIGHT + 8;
  const cell = 11;
  return (
    <>
      <Box at={[18, 18, SLAB_HEIGHT]} size={[94, 94, 8]} active={active} />
      {QR.flatMap((row, i) =>
        [...row].map((bit, j) => {
          if (bit === "0") return null;
          const x = 26.5 + i * cell;
          const y = 26.5 + j * cell;
          return (
            <polygon
              key={`${i}-${j}`}
              points={polygon([x, y, z], [x + cell, y, z], [x + cell, y + cell, z], [x, y + cell, z])}
              className={active ? "fill-accent" : "fill-[#8b93a1]"}
            />
          );
        }),
      )}
    </>
  );
}

const MODELS: ((props: { active: boolean }) => ReactNode)[] = [Wallet, Gates, Coins, Blocks, QrPlate];

/**
 * The mint pipeline drawn as an isometric model in plain SVG. It is a pointer shortcut for the
 * tabs beside it, so it is hidden from assistive technology.
 */
export function LifecycleDiagram({
  labels,
  active,
  onSelect,
}: {
  labels: readonly string[];
  active: number;
  onSelect: (index: number) => void;
}) {
  const [packetX, packetY] = project([active * STEP, 0, 0]);

  return (
    <svg viewBox="-122 -66 1010 618" className="block h-auto w-full select-none" aria-hidden>
      {labels.slice(1).map((label, index) => {
        const track = polygon(
          [index * STEP + SLAB, 58, 5],
          [(index + 1) * STEP, 58, 5],
          [(index + 1) * STEP, 72, 5],
          [index * STEP + SLAB, 72, 5],
        );
        return (
          <polygon
            key={label}
            points={track}
            className={`transition-colors duration-500 ${index < active ? "fill-accent" : "fill-[#d9dce2]"}`}
          />
        );
      })}

      {labels.map((label, index) => {
        const Model = MODELS[index];
        const [x, y] = project([index * STEP, 0, 0]);
        const isActive = index === active;
        return (
          <g
            key={label}
            transform={`translate(${x} ${y})`}
            onClick={() => onSelect(index)}
            className="group cursor-pointer"
          >
            <polygon
              points={polygon([8, 8, -14], [SLAB + 8, 8, -14], [SLAB + 8, SLAB + 8, -14], [8, SLAB + 8, -14])}
              className="fill-ink/[0.045]"
            />
            <motion.g initial={false} animate={{ y: isActive ? -LIFT : 0 }} transition={spring}>
              <Box at={[0, 0, 0]} size={[SLAB, SLAB, SLAB_HEIGHT]} active={isActive} />
              <Model active={isActive} />
            </motion.g>
            <text
              x={72}
              y={14}
              className={`hidden text-[17px] tracking-tight transition-colors sm:block ${isActive ? "fill-ink font-semibold" : "fill-muted font-medium group-hover:fill-ink"}`}
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* The ticket itself, travelling with the selected step. */}
      <motion.g
        initial={false}
        animate={{ x: packetX, y: packetY }}
        transition={{ type: "spring", stiffness: 90, damping: 19 }}
        className="pointer-events-none"
      >
        <TicketPacket />
      </motion.g>
    </svg>
  );
}

function TicketPacket() {
  const faces = boxFaces([40, 50, 106], [50, 30, 5]);
  return (
    <g className="stroke-accent" strokeLinejoin="round">
      <polygon points={faces.left} className="fill-accent-hover" />
      <polygon points={faces.right} className="fill-accent-hover" />
      <polygon points={faces.top} className="fill-accent" />
      <polyline
        points={polygon([76, 50, 111], [76, 80, 111])}
        className="fill-none stroke-white"
        strokeDasharray="3 3"
      />
    </g>
  );
}
