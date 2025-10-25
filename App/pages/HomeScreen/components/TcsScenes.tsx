import React, { PureComponent } from 'react';
import Svg, { Path, Defs, LinearGradient, Stop, Circle, Line } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import Auto from '../icon/ControlPanel/Auto.svg';
import Cold from '../icon/ControlPanel/Cold.svg';
import Dry from '../icon/ControlPanel/Dry.svg';
import Heat from '../icon/ControlPanel/Heat.svg';
import Setting from '../icon/ControlPanel/Setting.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import WarmHeat from '../icon/ControlPanel/WarmHeat.svg';
import Wind from '../icon/ControlPanel/Wind.svg';
import Hen from '../icon/Knobv2.svg';
import { Center } from 'native-base';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { modeColor } from '../../../utils/util';
import Vector from '../icon/Vector.svg';
import NoHot from '../icon/NoHot.svg';

export default class TcsScenes extends PureComponent {
  static defaultProps = {
    radius: 100,
    strokeWidth: 20,
    openingRadian: Math.PI / 4,
    backgroundTrackColor: '#e8e8e8',
    linearGradient: [
      { stop: '0%', color: '#1890ff' },
      { stop: '100%', color: '#f5222d' },
    ],
    min: 0,
    max: 100,
    buttonRadius: 12,
    buttonBorderColor: '#fff',
    buttonStrokeWidth: 1,
    barLength: 10,
    barColor: '#141923',
    // 新增：滑块最小间距（百分比值）
    minGap: 5,
  };

  constructor(props) {
    super(props);

    this.state = {
      value: props.value || props.min,
      startValue: props.startValue || props.min,
    };

    this._containerRef = React.createRef();
    this.draggingPoint = null;
  }

  _handlePanResponderGrantStart = () => {
    const { startValue } = this.state;
    this._moveStartValue = startValue;
    this._moveStartRadian = this.getRadianByValue(startValue);
    this._startCartesian = this.polarToCartesian(this._moveStartRadian);
    this.props.onPanResponderGrant?.();
  }

  _handlePanResponderGrant = () => {
    const { value } = this.state;
    this._moveStartValue = value;
    this._moveStartRadian = this.getRadianByValue(value);
    this._startCartesian = this.polarToCartesian(this._moveStartRadian);
    this.props.onPanResponderGrant?.();
  };

  _handlePanResponderMove = gestureState => {
    const { min, max, step, openingRadian, minGap } = this.props;
    let { x, y } = this._startCartesian;
    x += gestureState.translationX;
    y += gestureState.translationY;
    const radian = this.cartesianToPolar(x, y);
    const ratio = (this._moveStartRadian - radian) / ((Math.PI - openingRadian) * 2);
    const diff = max - min;
    let value;

    if (step) {
      value = this._moveStartValue + Math.round((ratio * diff) / step) * step;
    } else {
      value = this._moveStartValue + ratio * diff;
    }

    // 核心修复1：终点不能小于起点 + 最小间距
    const minAllowedValue = this.state.startValue + minGap;
    value = Math.max(minAllowedValue, Math.min(max, value));
    
    this.setState(({ value: curValue }) => {
      value = Math.abs(value - curValue) > diff / 4 ? curValue : value;
      return { value: value };
    });

    this._fireChangeEvent('onChange');
  };

  _handlePanResponderMoveStart = gestureState => {
    const { min, max, step, openingRadian, minGap } = this.props;
    let { x, y } = this._startCartesian;
    x += gestureState.translationX;
    y += gestureState.translationY;
    const radian = this.cartesianToPolar(x, y);
    const ratio = (this._moveStartRadian - radian) / ((Math.PI - openingRadian) * 2);
    const diff = max - min;
    let startValue;

    if (step) {
      startValue = this._moveStartValue + Math.round((ratio * diff) / step) * step;
    } else {
      startValue = this._moveStartValue + ratio * diff;
    }

    // 核心修复2：起点不能大于终点 - 最小间距
    const maxAllowedValue = this.state.value - minGap;
    startValue = Math.max(min, Math.min(maxAllowedValue, startValue));
    
    this.setState(({ startValue: curStartValue }) => {
      startValue = Math.abs(startValue - curStartValue) > diff / 4 ? curStartValue : startValue;
      return { startValue: startValue };
    });

    this._fireChangeEventStart('onStartValueChange');
  };

  // 保持原有手势结束处理方法
  _handlePanResponderEnd = (e, gestureState) => {
    if (this.props.disabled) {
      return;
    }
    this._fireChangeEvent('onComplete');
    this.props.onPanResponderMove?.();
    this.draggingPoint = null;
  };
  
  _handlePanResponderEndStart = (e, gestureState) => {
    if (this.props.disabled) {
      return;
    }
    this._fireChangeEventStart('onComplete');
    this.props.onPanResponderMove?.();
    this.draggingPoint = null;
  };

  // 移除冲突的手势处理方法
  // _handleStartPointPanResponderGrant = () => {...}
  // _handleStartPointPanResponderMove = () => {...}
  // _handleEndPointPanResponderGrant = () => {...}
  // _handleEndPointPanResponderMove = () => {...}

  _fireChangeEvent = event => {
    if (this.props[event]) {
      this.props[event](this.state.value);
    }
  };
  
  _fireChangeEventStart = event => {
    if (this.props[event]) {
      this.props[event](this.state.startValue);
    }
  };

  // 保持原有坐标转换方法
  polarToCartesian(radian) {
    const { radius } = this.props;
    const distance = radius + this._getExtraSize() / 2;
    const x = distance + radius * Math.sin(radian);
    const y = distance + radius * Math.cos(radian);
    return { x, y };
  }

  cartesianToPolar(x, y) {
    const { radius } = this.props;
    const distance = radius + this._getExtraSize() / 2;
    if (x === distance) {
      return y > distance ? 0 : Math.PI / 2;
    }
    const a = Math.atan((y - distance) / (x - distance));
    return (x < distance ? (Math.PI * 3) / 2 : Math.PI / 2) - a;
  }

  // 保持原有弧度计算方法
  getCurrentRadian() {
    return this.getRadianByValue(this.state.value);
  }
  
  getCurrentStartRadian() {
    return this.getRadianByValue(this.state.startValue);
  }

  getRadianByValue(value) {
    const { openingRadian, min, max } = this.props;
    return (
      ((Math.PI - openingRadian) * 2 * (max - value)) / (max - min) +
      openingRadian
    );
  }

  _getExtraSize() {
    const { strokeWidth, buttonRadius, buttonStrokeWidth } = this.props;
    return Math.max(strokeWidth, (buttonRadius + buttonStrokeWidth) * 2);
  }

  render() {
    const {
      radius,
      strokeWidth,
      backgroundTrackColor,
      openingRadian,
      linearGradient,
      buttonRadius,
      buttonBorderColor,
      buttonFillColor,
      buttonStrokeWidth,
      style,
      contentContainerStyle,
      children,
      currentMode,
      disabled = false,
      powerOn = false,
      visible = false,
      onPanResponderGrant,
      onPanResponderMove,
      barLength,
      barColor,
    } = this.props;

    const pan = Gesture.Pan()
      .enabled(!disabled)
      .onBegin(this._handlePanResponderGrant)
      .onChange(this._handlePanResponderMove)
      .onEnd(this._handlePanResponderEnd)
      .onFinalize(this._handlePanResponderEnd);
      
    const startPan = Gesture.Pan()
      .enabled(!disabled)
      .onBegin(this._handlePanResponderGrantStart)
      .onChange(this._handlePanResponderMoveStart)
      .onEnd(this._handlePanResponderEndStart)
      .onFinalize(this._handlePanResponderEndStart);

    const svgSize = radius * 2 + this._getExtraSize();
    const startRadian = 2 * Math.PI - openingRadian;
    const startPoint = this.polarToCartesian(startRadian);
    const endPoint = this.polarToCartesian(openingRadian);
    const currentRadian = this.getCurrentRadian();
    const curPoint = this.polarToCartesian(currentRadian);

    const currentStartRadian = this.getCurrentStartRadian();
    const currentStartPoint = this.polarToCartesian(currentStartRadian);

    // 保持原有横杠坐标计算
    const startBarStart = this.polarToCartesian(startRadian);
    const startBarEndX = startBarStart.x + 2 * Math.sin(startRadian + Math.PI / 2);
    const startBarEndY = startBarStart.y +2 * Math.cos(openingRadian - Math.PI / 2);

    const endBarStart = this.polarToCartesian(openingRadian);
    const endBarEndX = endBarStart.x + 2 * Math.sin(openingRadian - Math.PI / 2);
    const endBarEndY = endBarStart.y + 2 * Math.cos(openingRadian - Math.PI / 2);
    
    const contentStyle = [styles.content, contentContainerStyle];

    const IconColor = !powerOn
      ? 'rgba(208, 213, 219, 1)'
      : modeColor[currentMode][1].color;

    const ModeIcon = {
      Auto: <Auto height={24} width={24} color={IconColor} />,
      Cold: <Cold height={24} width={24} color={IconColor} />,
      Dry: <Dry height={24} width={24} color={IconColor} />,
      RH:<Dry height={24} width={24} color={IconColor} />,
      Heat: <Heat height={24} width={24} color={IconColor} />,
      Setting: <Setting height={24} width={24} color={IconColor} />,
      Warm: <Warm height={24} width={24} color={IconColor} />,
      WarmHeat: <WarmHeat height={24} width={24} color={IconColor} />,
      Wind: <Wind height={24} width={24} color={IconColor} />,
      Hen: <Hen height={24} width={24} color={IconColor} />,
      DHotWaterRate: <NoHot height={24} width={24} color={IconColor} />,
      NHotWater: <Vector height={24} width={24} color={IconColor} />,
    };

    return (
      <View ref={this._containerRef} style={[styles.container, style]}>
        <View style={contentStyle}>{children}</View>
        <Svg width={svgSize} height={svgSize}>
          <Defs>
            <LinearGradient x1="0%" y1="100%" x2="100%" y2="0%" id="gradient">
              {linearGradient.map((item, index) => (
                <Stop
                  key={'stop' + item.stop}
                  offset={item.stop}
                  stopColor={item.color}
                />
              ))}
            </LinearGradient>
          </Defs>
          <Path
            strokeWidth={strokeWidth}
            stroke={backgroundTrackColor}
            fill="none"
            strokeLinecap="round"
            d={`M${startPoint.x},${startPoint.y} A ${radius},${radius},0,${
              startRadian - openingRadian >= Math.PI ? '1' : '0'
            },1,${endPoint.x},${endPoint.y}`}
          />
          {/* 修复渐变轨道的大弧/小弧判断 */}
          <Path
            strokeWidth={strokeWidth}
            stroke="url(#gradient)"
            fill="none"
            strokeLinecap="round"
            d={`M${currentStartPoint.x},${currentStartPoint.y} A ${radius},${radius},0,${
              currentStartRadian - currentRadian >= Math.PI ? '1' : '0'
            },1,${curPoint.x},${curPoint.y}`}
          />
          <Circle
            cx={curPoint.x}
            cy={curPoint.y}
            r={buttonRadius}
            fill={buttonFillColor || buttonBorderColor}
            stroke={buttonBorderColor}
            strokeWidth={buttonStrokeWidth}
          />
          
          <Circle
            cx={currentStartPoint.x}
            cy={currentStartPoint.y}
            r={buttonRadius}
            fill={buttonFillColor || buttonBorderColor}
            stroke={buttonBorderColor}
            strokeWidth={buttonStrokeWidth}
          />
          <Line
            x1={startBarStart.x}
            y1={startBarStart.y}
            x2={startBarEndX}
            y2={startBarEndY}
            stroke={barColor}
            strokeWidth={strokeWidth-16}
          />
          
          <Line
            x1={endBarStart.x}
            y1={endBarStart.y}
            x2={endBarEndX}
            y2={endBarEndY}
            stroke={barColor}
            strokeWidth={strokeWidth-16}
          />
        </Svg>

        {visible?
          <Center
            p={'10px'}
            style={{
              position: 'absolute',
              left: curPoint.x - buttonRadius - 12,
              top: curPoint.y - buttonRadius - 12,
            }}>
            {ModeIcon[currentMode]}
          </Center>
         : (
          <GestureDetector gesture={pan}>
            <Center
              hitSlop={{top: 40, bottom: 40, left: 40, right: 40}}
              p={'10px'}
              style={{
                position: 'absolute',
                left: curPoint.x - buttonRadius - 12,
                top: curPoint.y - buttonRadius - 12,
              }}>
              {ModeIcon[currentMode]}
            </Center>
          </GestureDetector>
        )}
        {visible?
          <Center
            p={'10px'}
            style={{
              position: 'absolute',
              left: currentStartPoint.x - buttonRadius - 12,
              top: currentStartPoint.y - buttonRadius - 12,
            }}>
            {ModeIcon[currentMode]}
          </Center>
         : (
          <GestureDetector gesture={startPan}>
            <Center
              hitSlop={{top: 40, bottom: 40, left: 40, right: 40}}
              p={'10px'}
              style={{
                position: 'absolute',
                left: currentStartPoint.x - buttonRadius - 12,
                top: currentStartPoint.y - buttonRadius - 12,
              }}>
              {ModeIcon[currentMode]}
            </Center>
            </GestureDetector>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    right: 0,
  },
});
