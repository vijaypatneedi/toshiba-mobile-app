import request, { URLS } from '../../utils/request';
import { getParamStr } from '../../utils/util';

const { shifuUrl, controlUrl, shadowUrl, houseUrl, messageUrl, appV2Url } = URLS;

interface Params {
  success: boolean;
  data: any;
  error: string;
}

function requestGraphql(url: string, query: string): Promise<Params> {
  return request(url, 'POST', {
    query,
  });
}

/**
 * 首页列表
 * @returns
 */
export function getHomeScreenList(houseId: number): Promise<Params> {
  return requestGraphql(
    appV2Url,
    `query{
      appRoomIduList_v4(houseId:${houseId}){
        iduNames
        gatewayId
        snCode
        roomName
        roomId
        orderNum
        iduState
        outerFactory
        modelInfoStr
        extraInfoStr
        isFloorHeat
        extendInfoStr
        deviceType
        isTianfuDishui
        iduList{
          iduName
          deviceType
        }
      }
    }`,
  );
}

/**
 * 首页列表
 * @returns
 */
export function getRoomModel(houseId: number, roomId: number): Promise<Params> {
  return requestGraphql(
    appV2Url,
    `query {
  appRoomIduList_v2(houseId: ${houseId}, roomId: ${roomId}) {
    modelInfoStr
    roomId
    roomName
    outerFactory
    extraInfoStr
  }
}`,
  );
}

/**
 * 首页列表
 * @returns
 */
export function iduStateOne(gatewaySn: number): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query{
      iduStateQueryV2(gatewaySn:"${gatewaySn}"){
      gatewaySn
      iduSn
      AuxFun__eco
      AuxFun__elec
      AuxFun__force
      AuxFun__light
      AuxFun__silent
      AuxFun__sleep
      AuxFun__swingi
      AuxFun__swingo
      AuxFun__lock_M
      AuxFun__lock_R
      O_Ts
      F_def
      O_mute
      O_Away
      gatewayId
      I_fan
      I_mode
      I_onoff
      iduName
      T_room
      T_set
      ver
      hor
      I_flt_cur
      I_flt_all
      hrv_exchage
      hrv_air
      hrv_state
      fresh
      RH
      pro_code
      error_code
      iduSn
      oduSn
      is_online
      gatewayId
      T4
      O_mode
      O_elec
      T_wOut
      extraInfo
      }
    }`,
  );
}

// /**
//  * 首页列表
//  * @returns
//  */
// export function iduStateOne(gatewaySn: number): Promise<Params> {
//   return requestGraphql(
//     controlUrl,
//     `query{
//       iduStateQuery(gatewaySn:"${gatewaySn}"){
//       gatewaySn
//       iduSn
//       AuxFun__eco
//       AuxFun__elec
//       AuxFun__force
//       AuxFun__light
//       AuxFun__silent
//       AuxFun__sleep
//       AuxFun__swingi
//       AuxFun__swingo
//       AuxFun__lock_M
//       AuxFun__lock_R
//       O_Ts

//       F_def
//       O_mute
//       O_Away
//       gatewayId
//       I_err__E0
//       I_fan
//       I_mode
//       I_onoff
//       iduName
//       T_room
//       T_set
//       I_err__ED
//       I_err__EC
//       I_err__EF
//       I_err__EE
//       I_err__EB
//       I_err__EA
//       I_err__E8
//       I_err__E7
//       I_err__E9
//       I_err__E4
//       I_err__E3
//       I_err__E6
//       I_err__E5
//       I_err__E0
//       I_err__E1
//       I_err__E2
//       ver
//       hor
//       I_pro__P0
//       I_pro__P1
//       I_pro__P2
//       I_pro__P3
//       I_pro__P4
//       I_pro__P5
//       I_pro__P6
//       I_pro__P7
//       I_pro__P8
//       I_pro__P9
//       I_pro__PA
//       I_pro__PB
//       I_pro__PC
//       I_pro__PD
//       I_pro__PE
//       I_pro__PF
//       I_flt_cur
//       I_flt_all
//       hrv_exchage
//       hrv_air
//       hrv_state
//       fresh
//       RH
//       pro_code
//       error_code

//       iduSn
//       oduSn
//       isOnline
//       Od_err__L8
//       Od_err__L9
//       Od_err__L2
//       Od_err__L3
//       Od_err__L0
//       Od_err__L1
//       Od_err__L7
//       Od_err__L4
//       Od_err__L5
//       gatewayId
//       sh
//       Od_err__LB
//       Od_err__LC
//       Od_err__LA
//       Od_err__LF
//       Od_err__LD
//       sp
//       Od_err__LE
//       st_A
//       T4
//       st_B
//       oduName
//       DC_A
//       DC_B
//       AC_v
//       tgtHz3
//       tgtHz2
//       O_err__E9
//       Tcoola
//       Tcoolb
//       O_err__E1
//       O_err__E2
//       O_err__E3
//       O_err__E4
//       O_pro2__H0
//       Od_tB
//       O_err__E4
//       O_pro2__H1
//       Od_tA
//       O_err__E5
//       O_err__E6
//       dp
//       O_mode
//       O_ElecU

//       }
//     }`,
//   );
// }

/**
 * App修改信息
 * @returns
 */
export function controlShadow(params: {}): Promise<Params> {
  console.log(`mutation{controlShadow(param:{
      ${getParamStr(params)}
    })}`);
  return requestGraphql(
    shadowUrl,
    `mutation{controlShadow(param:{
      ${getParamStr(params)}
    })}`,
  );
}

/**
 * App修改信息
 * @returns
 */
export function ChillerControlShadow(params: {}, extra): Promise<Params> {
  console.log(`mutation{controlShadow(param:{
      ${getParamStr(params)}
      extraCtrlInfo:"${extra}"
    })}`);
  return requestGraphql(
    shadowUrl,
    `mutation{controlShadow(param:{
      ${getParamStr(params)}
      extraCtrlInfo:"${extra}"
    })}`,
  );
}

export function controlShadow2(params: {}): Promise<Params> {
  return requestGraphql(
    shadowUrl,
    `mutation{controlShadow(param:{
      ${getParamStr(params)}, memory:{active: true}
    })}`,
  );
}

/**
 * 首页排序
 * @returns
 */
export function roomSort(id: number, list: string): Promise<Params> {
  console.log(`mutation{appRoomSort(sort:{
    houseId:${id}
    roomSort:[${list}]
})}`);
  return requestGraphql(
    houseUrl,
    `mutation{appRoomSort(sort:{
    houseId:${id}
    roomSort:[${list}]
})}`,
  );
}

/**
 * 首页告警
 * @returns
 */
export function getAlarm(): Promise<Params> {
  return requestGraphql(
    messageUrl,
    `query{alarmList{
  messageContent
  messageId
}}`,
  );
}

/**
 * gateway-state  state服务 gatewayStateInfoGet
 * @returns
 */
export function gatewayStateInfoGet(gatewaySn: number): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query{
      gatewayStateInfoGet(gatewaySn:"${gatewaySn}"){
        gateway_sn
        odu_connected
        extra_info
     
      }
    }`,
  );
}

/**
 * gateway-info  device服务   appGatewayFetch
 * @returns
 */
export function appGatewayFetch(snCode: string): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{
      appGatewayFetch(snCode:"${snCode}"){
        extraInfoStr
     
      }
    }`,
  );
}
/**
 * odu-state  state服务   oduStateQuery
 * @returns
 */
export function oduStateQuery(
  gatewaySn: string,
  oduNames: string,
): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query{
      oduStateQueryAll(gateway_sn:"${gatewaySn}",device_name:"${oduNames}"){
       
       extra_info
     
      }
    }`,
  );
}

/**
 * 首页列表
 * @returns
 */
export function getHomeScreenListByRoom(
  houseId: number,
  roomId: number,
): Promise<Params> {
  return requestGraphql(
    appV2Url,
    `query{
      appRoomIduList_v4(houseId:${houseId},roomId:${roomId}){
        iduNames
        gatewayId
        snCode
        roomName
        roomId
        orderNum
        iduState
        outerFactory
        modelInfoStr
        extraInfoStr
        isFloorHeat
        extendInfoStr
        deviceType
        isTianfuDishui
        iduList{
          iduName
          deviceType
        }
      }
    }`,
  );
}

/**
 *
 * @returns
 */
export function iduStateOneV2(
  gatewaySn: number,
  oduNames: string,
): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query{
      iduStateQueryAll(gateway_sn:"${gatewaySn}",device_name:"${oduNames}"){
      extra_info
    
     
      }
    }`,
  );
}
/**
 *
 * @param gatewaySn
 * @param oduNames
 * @returns
 */
export function appGatewayMoreParamsList(gatewaySn: number): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{
      appGatewayMoreParamsList(params:{gateway_sn:"${gatewaySn}"}){
        extra_info
      }
    }`,
  );
}

/**
 * chiller告警
 * @returns
 */
export function getChillerAlert(sn: number): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query {
    getOduAlertByGatewaySn(gatewaySn: "${sn}") {
    deviceName
    alertCode
    simpleName
  }
}`,
  );
}

/**
 * 录入室外主机序列号
 * @param payload
 * @returns
 */
export function appOduPlus(sn: number, odu: string): Promise<Params> {
  return request(shifuUrl, 'POST', {
    query: `query{
  appOduDetailPlus(sn: "${sn}",odu_name: "${odu}") {
    oduId,oduName,extraInfoStr
  }
}`,
  });
}
/**
 *趋势曲线
 * @returns
 */
export function ieqxDataFetch(
  gatewaySn: number,
  oduNames: string,
  timeScope: string,
): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query{
      ieqxDataFetch(gateway_sn:"${gatewaySn}",device_name:"${oduNames}",time_scope:"${timeScope}"){
     gateway_sn
  

    time_scope

    temperature {
      key
      value
    }
    humidity {
      key
      value
    }
    co2 {
      key
      value
    }

    pm25 {
      key
      value
    }

    tvoc {
      key
      value
    }
  
      }
    }`,
  );
}