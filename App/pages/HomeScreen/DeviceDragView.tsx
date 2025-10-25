import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import DeviceItem from './components/DeviceItem';
import DeviceSkeleton from './components/DeviceSkeleton';
import { AutoDragSortableView } from 'react-native-drag-sort';
import { convertTemperature, getIduMode,getOduMode } from '../../utils/util';
import { ChillerControlShadow, controlShadow, roomSort } from '../../services/Home/Home';
import cloneDeep from 'lodash/cloneDeep';

const { width } = Dimensions.get('window');

const parentWidth = width - 8;
const childrenWidth = width / 2 - 24;
const childrenHeight = 144;

const DeviceDragView = ({ setSorting }) => {
  const dispatch = useDispatch();

  const { homeScreenList, homeScreenLoading } = useSelector(
    state => state.Control,
  );
  const { userPreferences, currentHouseId, houseUserList, userInfo } =
    useSelector(state => state.Mine);

  const [isAdmin, setIsAdmin] = useState(false);
  const unlockTimeout = useRef(null);


  // 设置是否为管理员
  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  // 防止在组件卸载时存在定时器未清除
  useEffect(() => {
    return () => {
      if (unlockTimeout.current) {
        clearTimeout(unlockTimeout.current);
      }
    };
  }, []);


  return (
    <AutoDragSortableView
      dataSource={
        homeScreenLoading
          ? [
              { name: 'skeleton' },
              { name: 'skeleton' },
              { name: 'skeleton' },
              { name: 'skeleton' },
              { name: 'skeleton' },
              { name: 'skeleton' },
            ]
          :  homeScreenList
      }
      onClickItem={(_, item, index) => {
        if (!homeScreenLoading && item?.iduState !== '0') {
          dispatch({
            type: 'Control/updateState',
            payload: { tabIndex: index + 1 },
          });
        }
      }}
      parentWidth={parentWidth}
      childrenWidth={childrenWidth}
      marginChildrenBottom={20}
      marginChildrenRight={8}
      marginChildrenLeft={8}
      // fixedItems={[0]}
      onDragStart={() => {
        setSorting(true);
      }}
      onDragEnd={() => {
        setSorting(false);
      }}
      sortable={!homeScreenLoading && isAdmin}
      childrenHeight={childrenHeight}
      onDataChange={value => {
        try {
          let list = '';
          value.forEach((item, index) => {
            if (index > 0) {
              list = list + ',';
            }
            list = list + `{roomId: ${item.roomId}, orderNum: ${index}}`;
          });
          roomSort(currentHouseId, list).then(res => {
            dispatch({ type: 'Control/initHomeScreenList' });
          });
        } catch (e) {
        
        }
      }}
      keyExtractor={(item, index) =>
        homeScreenLoading ? item.name + index : item?.roomId
      } // FlatList作用一样，优化
      renderItem={(item, index) => {
        if (item.name === 'skeleton') {
          return <DeviceSkeleton type={false} key={index} />;
        }

        const getFill = (value,step: '1.0' | '0.5') => {
          const modelInfo = JSON.parse(item?.modelInfoStr);
          const defaultTempMax = modelInfo?.temperatureModel?.max_value || 32;
          const defaultTempMin = modelInfo?.temperatureModel?.min_value || 16;

          if (value > defaultTempMax) {
            return step == '0.5' ? defaultTempMax.toFixed(1) : defaultTempMax;
          } else if (value < defaultTempMin) {
            return step == '0.5' ? defaultTempMin.toFixed(1) : defaultTempMin;
          } else {
            
            
            return step == '0.5' ? value.toFixed(1) : value;
          }
        };

        return (
          <DeviceItem
            key={item.roomId}
            unit={userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}
            name={item?.roomName|| item?.iduName}
            powerOn={item.powerOn}
            OMode={item?.isTianfuDishui? getOduMode(item?.iduStatus?.O_mode):'关机'}
            mode={ (item?.currentMode || getIduMode(item?.iduStatus?.I_mode)) }
            signal={Math.min(6, item?.fan)}
            temperature={
              userPreferences?.temperatureUnit === 'f'
                ? convertTemperature(
                  getFill(item.temp),
                  'f',
                  userPreferences?.temperatureUnitScale,
                )
                : getFill(item.temp,userPreferences?.temperatureUnitScale)
            }
            temp={
              (userPreferences?.temperatureUnit === 'f'
                ? convertTemperature(
                  (item.iduStatus?.O_Ts ?? 35),
                    'f',
                    userPreferences?.temperatureUnitScale,
                  )
                :  Number(item.iduStatus?.O_Ts ?? 35)).toFixed(1)
            }
            Twout={(
              userPreferences?.temperatureUnit === 'f'
                ? convertTemperature(
                  (item.iduStatus?.T_wOut ?? 25),
                    'f',
                    userPreferences?.temperatureUnitScale,
                  )
                :  Number(item.iduStatus?.T_wOut ?? 25)).toFixed(1)
            }
            disabled={item?.iduState === '0'}
            warnCode={item?.err[0] || ''}
            onPressButton={() => {
              if (item?.iduState === '0') {
                return;
              }
              if (item?.err?.length > 0 && !item.powerOn) {
                dispatch({
                  type: 'Control/updateState',
                  payload: { showIduErrPanel: true, iduErr: item.err },
                });
                // return; // 如果希望在有错误时阻止后续操作，可以取消注释
              }
              try {
        
                const modelInfoStr = JSON.parse(item.modelInfoStr);
                modelInfoStr.Aux_onoff__idcb ? ChillerControlShadow({
                     gatewaySn: item.snCode.toString(),
                  deviceSn: item.iduNames.join(','),
                 
                },`{\\"Aux_onoff__idcb\\\": ${item.powerOn
                    ? parseInt(modelInfoStr.Aux_onoff__idcb.off, 10)
                    : parseInt(modelInfoStr.Aux_onoff__idcb.on, 10)}}`): 
                controlShadow({
                   gatewaySn: item.snCode.toString(),
                  deviceSn: item.iduNames.join(','),
                  onOff: item.powerOn
                    ? parseInt(modelInfoStr.onOffModel.off, 10)
                    : parseInt(modelInfoStr.onOffModel.on, 10),
                });
              } catch (e) {
         
              }
              // 仅在锁定状态下更新 Redux
              dispatch({
                type: 'Control/updateState',
                payload: { homeScreenList:  homeScreenList.map(room => {
                  if (room.roomId === item.roomId) {
                    return { ...room, powerOn: !room.powerOn, err: item.err };
                  }
                  return room;
                }) }
              });
            }}
            item={item}
          />
        );
      }}
    />
  );
};

export default DeviceDragView;