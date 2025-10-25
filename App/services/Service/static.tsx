import request, {URLS} from '../../utils/request';
import {getParamStr} from '../../utils/util';

const {shifuUrl} = URLS;
const {extendUrl} = URLS;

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
 * 获取房屋的空调使用
 * @returns
 */
export function getHouseUsage(
  houseId: number,
  statTime: 'day' | 'week' | 'month',
): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{houseStat(houseId:${houseId},statTime:"${statTime}"){
    statResultList{
     partition
    useTime
    }
    rate
   
}}`,
  );
}

/**
 * 获取房屋的空调使用详情
 * @returns
 */
export function getHouseUsageDetail(
  houseId: number,
  statTime: 'day' | 'week' | 'month',
): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{
  houseStatdetails(statTime:"${statTime}",houseId:${houseId}){
   
    roomList {
      roomName
      useTime
      deviceType
    }
  }
}`,
  );
}

/**
 * 获取服务告警
 * @returns
 */
export function getAlarmList(
  houseId: number,
): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{houseDeviceAlertRecord(alert:{houseId:${houseId}}){
    data{
    deviceType
    updateTime
    alertCode
    deviceName
    gatewaySn
    userId
    }
    total
}}`,
  );
}

/**
 * 获取服务告警
 * @returns
 */
export function houseDeviceAlertRecordDetail(
  houseId: number,
  day:number,
  pageSize:number,pageNum:number
): Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{houseDeviceAlertRecordDetail(alert:{houseId:${houseId},pageNum:${pageNum},pageSize:${pageSize},day:${day}}){
    data{
    deviceType
    updateTime
    alertCode
    deviceName
    gatewaySn
    recover
    userId
    map
    }
    total
}}`,
  );
}

export function houseDeviceAlertParam(
  houseId: number,
  map:string
):Promise<Params> {
  return requestGraphql(
    shifuUrl,
    `query{
  houseDeviceAlertParam(param: {houseId: ${houseId}, map:"${map}"}){
    oduSn
    errorCode
  }
}`,
  );
}


/**
 * 获取服务告警
 * @returns
 */
export function pubLinkSsoLogin(
  phone: number,
): Promise<Params> {
  return requestGraphql(
    extendUrl,
    `mutation{
  pubLinkSsoLogin(phone:"${phone}"){
    phone
    token
  }
}`,
  );
}

