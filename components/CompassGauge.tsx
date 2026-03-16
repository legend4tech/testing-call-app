
import React from "react";
import Svg, { Circle, G, Path } from "react-native-svg";

type Segment = { startDeg: number; endDeg: number; color: string };

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg + 180) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function CompassGauge({
  size = 240,
  ringWidth = 30,
  segments = [
    { startDeg: 0, endDeg: 180, color: "#00806D" },
  ],
  separatorDeg = 2,
  
  dottedInner = true,
  dotsCount = 28,
  dotsColor = "#F04438",
  dotsRadius = 0.57,
  needleDeg = 90,
  centerDotColor = "#0C2A28",
}: {
  size?: number;
  ringWidth?: number;
  segments?: Segment[];
  separatorDeg?: number;
  dottedInner?: boolean;
  dotsCount?: number;
  dotsColor?: string;
  dotsRadius?: number;
  needleDeg?: number;
  needleColor?: string;
  centerDotColor?: string;
}) {
  const cx = size / 2;
  const cy = size / 2; // Reverted cy to its original value
  const outerR = size / 2 - 6;
  const innerR = outerR - ringWidth;

  const midR = (outerR + innerR) / 2;
  const ringStroke = outerR - innerR;
  const dotR = innerR - ringWidth * 0.33;

  const clockRadius = ringStroke * 0.35; // Clock itself retains its size
  const backgroundClockRadius = 28; // New: Radius for the 56px background circle
  
  const clockCenterDotSize = 2.5;
  const numDotsCount = 8;
  const numDotsRadius = clockRadius * 0.65;
  const numDotSize = 1.4;

  // Custom Needle Path and Dimensions 
  const needleLength = 11; 
  const needleWidth = 8; 
  const baseRadius = 3; 

  // The path data for the arrow tip, made less sharp
  const needlePathData = `
    M ${-needleWidth / 2}, 0
    L 0, ${-needleLength}
    L ${needleWidth / 2}, 0
    Z
  `;

  return (
    <Svg width={250} height={190}>
      <G>
        {/* Main colored arcs */}
        {segments.map((seg, i) => {
          const shrink = separatorDeg / 2;
          const adjustedStart = seg.startDeg + shrink;
          const adjustedEnd = seg.endDeg - shrink;

          return (
            <Path
              key={i}
              d={arcPath(cx, cy, midR, adjustedStart, adjustedEnd)}
              stroke={seg.color}
              strokeWidth={ringStroke}
              strokeLinecap="butt"
              fill="none"
            />
          );
        })}
        
        {/* White separator line */}
        {segments.length > 1 && (
          <Path
            d={arcPath(cx, cy, midR, needleDeg - separatorDeg / 2, needleDeg + separatorDeg / 2)}
            stroke="#FFFFFF"
            strokeWidth={ringStroke}
            strokeLinecap="butt"
            fill="none"
          />
        )}
        
        {/* Dotted inner semicircle */}
        {dottedInner &&
          Array.from({ length: dotsCount }).map((_, i) => {
            const angle = (i / dotsCount) * 180;
            const p = polarToCartesian(cx, cy, dotR, angle);
            return (
              <Circle
                key={`dot-${i}`}
                cx={p.x}
                cy={p.y}
                r={dotsRadius}
                fill={dotsColor}
              />
            );
          })}
          
        {/* This is the clock icon in the center */}
        {/* Now applying a transform to move the entire clock group up */}
        <G transform={`translate(0, -30)`}>
          {/* Background circle for the clock - now with its own fixed radius */}
          <Circle
            cx={cx}
            cy={cy}
            r={backgroundClockRadius} // Use the new backgroundClockRadius
            fill="#1F1F1F" // Dark background color
          />

          {/* Outer circle of the clock - still uses the calculated clockRadius */}
          <Circle
            cx={cx}
            cy={cy}
            r={clockRadius}
            fill="none"
            stroke="#007E70"
            strokeWidth={3}
          />
          
          {/* Dots representing numbers on the clock face */}
          {Array.from({ length: numDotsCount }).map((_, i) => {
            const angle = (i / (numDotsCount - 1)) * 360;
            const rad = ((angle + 90) * Math.PI) / 180;
            const p = { x: cx + numDotsRadius * Math.cos(rad), y: cy + numDotsRadius * Math.sin(rad) };
            return (
              <Circle
                key={`clock-dot-${i}`}
                cx={p.x}
                cy={p.y}
                r={numDotSize}
                fill="#007E70"
              />
            );
          })}

          {/* Center hub dot */}
          <Circle cx={cx} cy={cy} r={clockCenterDotSize} fill={centerDotColor} />
          
          {/* The Speedometer Hand */}
          <G transform={`translate(${cx}, ${cy}) rotate(${needleDeg - 90})`}>
            <Path
              d={needlePathData}
              fill="#007E70"
            />
            {/* The rounded base of the needle */}
            <Circle cx={0} cy={0} r={baseRadius} fill="#007E70" />
          </G>
        </G>
      </G>
    </Svg>
  );
}