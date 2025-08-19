import React, { memo, type FC } from 'react';
import { SvgXml } from 'react-native-svg';

interface RectangleSVGProps {
  x: number;
  y: number;
}

const HomeSvg: React.FC<RectangleSVGProps> = ({ x, y }) => {
  return (
    <SvgXml
      width={x}
      height={y}
      xml={`<?xml version="1.0" encoding="UTF-8"?>
<svg id="Layer_2" data-name="Layer 2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 55.01 45.82">
  <defs>
    <style>
      .cls-1 {
        fill: #FF5733;
      }
    </style>
  </defs>
  <g id="Layer_1-2" data-name="Layer 1">
    <g id="Home">
      <g>
        <path class="cls-1" d="m47.03,26.1L27.72,9.44c-.12-.11-.3-.11-.43,0L7.98,26.1c-.06.05-.09.11-.11.19,0,0,0,0,0,0-.01.05-.02.08-.02.11v17.14c0,.62.22,1.16.65,1.61.43.45.94.68,1.54.68h12.76c.19,0,.34-.16.34-.35v-13.01c0-.2.15-.35.34-.35h8.06c.19,0,.34.16.34.35v13.01c0,.2.15.35.34.35h12.76c.59,0,1.1-.23,1.54-.68.43-.45.65-.99.65-1.61v-17.14s0-.03,0-.04c0-.1-.05-.19-.12-.25Z"/>
        <path class="cls-1" d="m55,23.09c-.02-.32-.15-.58-.38-.77l-7.47-6.5V1.25c0-.33-.1-.61-.31-.82-.2-.21-.47-.32-.78-.32h-6.55c-.32,0-.58.11-.79.32-.2.21-.31.49-.31.82v6.96L30.1.93c-.73-.62-1.59-.93-2.59-.93s-1.87.31-2.59.93L.38,22.32c-.23.19-.35.45-.38.77-.02.32.06.6.24.84l2.12,2.64c.18.21.42.35.72.39.27.02.55-.06.82-.25L27.5,6.11l23.61,20.61c.18.17.42.25.72.25h.1c.3-.05.53-.18.72-.39l2.12-2.64c.18-.24.26-.52.24-.84Z"/>
      </g>
    </g>
  </g>
</svg>`}
    />
  );
};

export default memo(HomeSvg);
