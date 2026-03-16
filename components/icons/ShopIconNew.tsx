import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const ShopIconNew = ({ stroke = '#DADADA', ...props }: SvgProps) => {
  return (
    <Svg width={25} height={24} viewBox="0 0 25 24" fill="none" {...props}>
      <Path
        d="M3.50977 11.2202V15.7102C3.50977 20.2002 5.30977 22.0002 9.79977 22.0002H15.1898C19.6798 22.0002 21.4798 20.2002 21.4798 15.7102V11.2202"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12.5005 12C14.3305 12 15.6805 10.51 15.5005 8.68L14.8405 2H10.1705L9.50048 8.68C9.32048 10.51 10.6705 12 12.5005 12Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18.8108 12C20.8308 12 22.3108 10.36 22.1108 8.35L21.8308 5.6C21.4708 3 20.4708 2 17.8508 2H14.8008L15.5008 9.01C15.6708 10.66 17.1608 12 18.8108 12Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.14037 12C7.79037 12 9.28037 10.66 9.44037 9.01L9.66037 6.8L10.1404 2H7.09037C4.47037 2 3.47037 3 3.11037 5.6L2.84037 8.35C2.64037 10.36 4.12037 12 6.14037 12Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12.5 17C10.83 17 10 17.83 10 19.5V22H15V19.5C15 17.83 14.17 17 12.5 17Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};