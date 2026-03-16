import React from "react";
import Svg, { Path, Defs, Pattern, Image, Use } from "react-native-svg";

interface VendorIllustrationProps {
  width?: number;
  height?: number;
}

export const VendorIllustration: React.FC<VendorIllustrationProps> = ({
  width = 181,
  height = 132,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 181 132" fill="none">
      <Defs>
        <Pattern
          id="vendorPattern"
          patternContentUnits="objectBoundingBox"
          width="1"
          height="1"
        >
          <Use
            href="#vendorImage"
            transform="matrix(0.00026487 0 0 0.000341352 0.0111623 0.163397)"
          />
        </Pattern>
        <Image
          id="vendorImage"
          width="4096"
          height="2560"
          preserveAspectRatio="none"
          href="https://res.cloudinary.com/dlmrfu7uw/image/upload/v1764853595/vendor_cdbwpb.png"
        />
      </Defs>
      <Path
        d="M49 19.5L33.5329 -4.53578V-33H209L212 131.5H106H0L63.7858 44.5196L49 19.5Z"
        fill="url(#vendorPattern)"
      />
    </Svg>
  );
};
