import request, {URLS} from '../../utils/request';
import {getParamStr} from '../../utils/util';
const {settingUrl} = URLS;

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
 * 修改偏好信息
 * @returns
 */
export function editPreferences(params, clear): Promise<Params> {
  if (clear) {
    return requestGraphql(
      settingUrl,
      `mutation{userInstall(userExtendData:{
          silent_start_time:null
          silent_end_time:null
      })}`,
    );
  }
  return requestGraphql(
    settingUrl,
    `mutation{userInstall(userExtendData:{
        ${getParamStr(params)}
    })}`,
  );
}

/**
 * 获取手机号
 * @returns
 */
export function getUserAccount(): Promise<Params> {
  return requestGraphql(
    settingUrl,
    `query{accountSecurity{
  phonenumber
  wxId
}}`,
  );
}

/**
 * 获取用户偏好设置
 * @returns
 */
export function getUserPreferences(): Promise<Params> {
  return requestGraphql(
    settingUrl,
    `query{userExtendInfo{
    autoOpenRepairOrder
  temperatureUnit
  temperatureUnitScale
  silentStartTime
  silentEndTime
}}`,
  );
}

/**
 * 获取VRF列表
 * @returns
 */
export function getVRFList(houseId): Promise<Params> {
  return requestGraphql(
    settingUrl,
    `query{vrfList(houseId:${houseId}){
  idus{
    iduId
    snCode
    iType
  }
  odus{
    oduId
    snCode
    oModel
  }
}}`,
  );
}

/**
 * 获取VRF列表
 * @returns
 */
export function editVRFList(
  id: number,
  snCode: string,
  type: 'idu' | 'odu',
): Promise<Params> {
  if (type === 'odu') {
    return requestGraphql(
      settingUrl,
      `mutation{oduSnUpdate(oduId:${id},snCode:"${snCode}")}`,
    );
  } else {
    return requestGraphql(
      settingUrl,
      `mutation{iduSnUpdate(iduId:${id},snCode:"${snCode}")}`,
    );
  }
}

/**
 * 获取网关信息 固件版本信息
 * @returns
 */
export function gateWayInfo(houseId): Promise<Params> {
  return requestGraphql(
    settingUrl,
    `query{gatewayInfo(houseId:${houseId}){
    remark
      hwVersion
    swVersion
    networkType
    version
    sn
    swVersion
    rssi
}}`,
  );
}
