import React from 'react';
import IconWarmAndWater from '../icon/atwWarmAndWater.svg';
import IconColdAndWater from '../icon/atwColdAndWater.svg';
import IconWater from '../icon/atwWater.svg';
import IconWaterDisable from '../icon/atwWaterDisable.svg';
import IconPowerOff from '../icon/atwPowerOff.svg';
import IconOffline from '../icon/atwOffline.svg';
import Cold from '../../icon/ControlPanel/Cold.svg';
import Warm from '../../icon/ControlPanel/Warm.svg';

import {SvgProps} from 'react-native-svg';

interface ATW_MODE_ICONS_PROPS {
  mode:
    | 'WarmAndWater'
    | 'Warm'
    | 'Cold'
    | 'ColdAndWater'
    | 'Water'
    | 'PowerOff'
    | 'Offline'
    | 'WaterDisable';
  restProps?: SvgProps;
}

export const ATW_MODE_ICONS = (props: ATW_MODE_ICONS_PROPS) => {
  const iconProps = props?.restProps || {};
  const Icons = {
    WarmAndWater: <IconWarmAndWater {...iconProps} />,
    ColdAndWater: <IconColdAndWater {...iconProps} />,
    Cold: <Cold color={'rgb(0,26,255)'} {...iconProps} />,
    Warm: <Warm color={'rgb(239,68,68)'} {...iconProps} />,
    Water: <IconWater {...iconProps} />,
    WaterDisable: <IconWaterDisable {...iconProps} />,
    PowerOff: <IconPowerOff {...iconProps} />,
    Offline: <IconOffline {...iconProps} />,
  };

  return Icons[props.mode];
};

export const ATW_MODE_CONFIG = {
  Cold: 1,
  Warm: 2,
  Water: 3,
  ColdAndWater: 4,
  WarmAndWater: 5,
};

export const getAtwMode = mode => {
  if (!mode) {
    return 'Warm';
  }
  const modeStr = mode?.toString();
  switch (modeStr) {
    case '1': {
      return 'Cold';
    }
    case '2': {
      return 'Warm';
    }
    case '3': {
      return 'Water';
    }
    case '4': {
      return 'ColdAndWater';
    }
    case '5': {
      return 'WarmAndWater';
    }
    default: {
      return 'Warm';
    }
  }
};
