import React, {PureComponent} from 'react';
import Svg, {Path, Defs, LinearGradient, Stop, Circle, Line} from 'react-native-svg';
import {StyleSheet, View} from 'react-native';
import Auto from '../icon/ControlPanel/Auto.svg';
import Cold from '../icon/ControlPanel/Cold.svg';
import Dry from '../icon/ControlPanel/Dry.svg';
import Heat from '../icon/ControlPanel/Heat.svg';
import Setting from '../icon/ControlPanel/Setting.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import WarmHeat from '../icon/ControlPanel/WarmHeat.svg';
import Wind from '../icon/ControlPanel/Wind.svg';
import Hen from '../icon/Knobv2.svg';
import {Center} from 'native-base';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {modeColor} from '../../../utils/util';
import Vector from '../icon/Vector.svg'; // 引入Vector图标
import NoHot from '../icon/NoHot.svg'; // 引入NoHot图标

export default class Tcs extends PureComponent {
  static defaultProps = {
    radius: 100, // 半径
    strokeWidth: 20, // 线宽
    openingRadian: Math.PI / 4, // 开口弧度，为了便于计算值为实际开口弧度的一半
    backgroundTrackColor: '#e8e8e8', // 底部轨道颜色
    linearGradient: [
      {stop: '0%', color: '#1890ff'},
      {stop: '100%', color: '#f5222d'},
    ], // 渐变色
    min: 0, // 最小值
    max: 100, // 最大值
    buttonRadius: 12, // 按钮半径
    buttonBorderColor: '#fff', // 按钮边框颜色
    buttonStrokeWidth: 1, // 按钮线宽
    barLength: 10, // 新增：横杠长度
    barColor: '#141923', // 新增：横杠颜色
  };

  constructor(props) {
    super(props);

    this.state = {
      value: props.value || props.min,
    };

    this._containerRef = React.createRef();
  }

  _handlePanResponderGrant = () => {
    /*
     * 记录开始滑动开始时的滑块值、弧度和坐标，用户后续值的计算
     */
    const {value} = this.state;
    this._moveStartValue = value;
    this._moveStartRadian = this.getRadianByValue(value);
    this._startCartesian = this.polarToCartesian(this._moveStartRadian);
    this.props.onPanResponderGrant?.();
  };

  _handlePanResponderMove = gestureState => {
    const {min, max, step, openingRadian} = this.props;
    let {x, y} = this._startCartesian;
    x += gestureState.translationX;
    y += gestureState.translationY;
    const radian = this.cartesianToPolar(x, y); // 当前弧度
    const ratio =
      (this._moveStartRadian - radian) / ((Math.PI - openingRadian) * 2); // 弧度变化所占比例
    const diff = max - min; // 最大值和最小值的差

    let value;
    if (step) {
      value = this._moveStartValue + Math.round((ratio * diff) / step) * step;
    } else {
      value = this._moveStartValue + ratio * diff;
    }
    // 处理极值
    value = Math.max(min, Math.min(max, value));
    this.setState(({value: curValue}) => {
      value = Math.abs(value - curValue) > diff / 4 ? curValue : value; // 避免直接从最小值变为最大值
      return {value: value};
    });
    // this.setState({ value });

    this._fireChangeEvent('onChange');
  };

  _handlePanResponderEnd = (e, gestureState) => {
    if (this.props.disabled) {
      return;
    }

    this._fireChangeEvent('onComplete');
    this.props.onPanResponderMove?.();
  };

  _fireChangeEvent = event => {
    if (this.props[event]) {
      this.props[event](this.state.value);
    }
  };

  /**
   * 极坐标转笛卡尔坐标
   * @param {number} radian - 弧度表示的极角
   */
  polarToCartesian(radian) {
    const {radius} = this.props;
    const distance = radius + this._getExtraSize() / 2; // 圆心距离坐标轴的距离
    const x = distance + radius * Math.sin(radian);
    const y = distance + radius * Math.cos(radian);
    return {x, y};
  }

  /**
   * 笛卡尔坐标转极坐标
   * @param {*} x
   * @param {*} y
   */
  cartesianToPolar(x, y) {
    const {radius} = this.props;
    const distance = radius + this._getExtraSize() / 2; // 圆心距离坐标轴的距离
    if (x === distance) {
      return y > distance ? 0 : Math.PI / 2;
    }
    const a = Math.atan((y - distance) / (x - distance)); // 计算点与圆心连线和 x 轴的夹角
    return (x < distance ? (Math.PI * 3) / 2 : Math.PI / 2) - a;
  }

  /**
   * 获取当前弧度
   */
  getCurrentRadian() {
    return this.getRadianByValue(this.state.value);
  }

  /**
   * 根据滑块的值获取弧度
   * @param {*} value
   */
  getRadianByValue(value) {
    const {openingRadian, min, max} = this.props;
    return (
      ((Math.PI - openingRadian) * 2 * (max - value)) / (max - min) +
      openingRadian
    );
  }

  /**
   * 获取除半径外额外的大小，返回线宽和按钮直径中较大的
   */
  _getExtraSize() {
    const {strokeWidth, buttonRadius, buttonStrokeWidth} = this.props;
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
      barLength, // 新增：横杠长度
      barColor, // 新增：横杠颜色
    } = this.props;

    const pan = Gesture.Pan()
      .enabled(!disabled)
      .onBegin(this._handlePanResponderGrant)
      .onChange(this._handlePanResponderMove)
      .onEnd(this._handlePanResponderEnd)
      .onFinalize(this._handlePanResponderEnd);

    const svgSize = radius * 2 + this._getExtraSize();
    const startRadian = 2 * Math.PI - openingRadian; // 起点弧度
    const startPoint = this.polarToCartesian(startRadian);
    const endPoint = this.polarToCartesian(openingRadian);
    const currentRadian = this.getCurrentRadian(); // 当前弧度
    const curPoint = this.polarToCartesian(currentRadian);
    // 计算开始横杠的坐标
    const startBarStart = this.polarToCartesian(startRadian);
    const startBarEndX = startBarStart.x + 2 * Math.sin(startRadian + Math.PI / 2);
    const startBarEndY = startBarStart.y +2 * Math.cos(openingRadian - Math.PI / 2);

    // 计算结尾横杠的坐标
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
          <Path
            strokeWidth={strokeWidth}
            stroke="url(#gradient)"
            fill="none"
            strokeLinecap="round"
            d={`M${startPoint.x},${startPoint.y} A ${radius},${radius},0,${
              startRadian - currentRadian >= Math.PI ? '1' : '0'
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
          {
            currentMode === 'NHotWater' || currentMode === 'DHotWaterRate' &&
             <Line
            x1={startBarStart.x}
            y1={startBarStart.y}
            x2={startBarEndX}
            y2={startBarEndY}
            stroke={barColor}
            strokeWidth={strokeWidth-16} // 横杠宽度可根据需求调整
          />
          }
          {
             currentMode === 'NHotWater' || currentMode === 'DHotWaterRate' &&
             <Line
            x1={endBarStart.x}
            y1={endBarStart.y}
            x2={endBarEndX}
            y2={endBarEndY}
            stroke={barColor}
            strokeWidth={strokeWidth-16} // 横杠宽度可根据需求调整
          />
          }
                                          
          
        </Svg>
      

        {
          visible?
          <Center
  
          p={'10px'}
          style={{
            position: 'absolute',
            left: curPoint.x - buttonRadius - 12,
            top: curPoint.y - buttonRadius - 12,
          }}>
          {ModeIcon[currentMode]}
        </Center>
        :
           <GestureDetector gesture={pan}>
          <Center
           hitSlop={{ top: 40, bottom: 40, left: 40, right: 40 }}
            p={'10px'}
            style={{
              position: 'absolute',
              left: curPoint.x - buttonRadius - 12,
              top: curPoint.y - buttonRadius - 12,
            }}>
            {ModeIcon[currentMode]}
          </Center>
        </GestureDetector> 
        }
        
        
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
