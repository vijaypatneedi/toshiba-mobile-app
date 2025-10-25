import request, { URLS } from '../../utils/request';
import { getParamStr } from '../../utils/util';
const { appUrl, houseUrl, settingUrl, controlUrl } = URLS;
interface Params {
  success: boolean;
  data: any;
  error: string;
}
interface AppUser {
  phonenumber: string;
  nickName: string;
  sex: string;
  avatar: string;
  province: string;
  city: string;
  district: string;
  fullAddress: string;
  email: string;
}

interface HouseInfo {
  houseId: number;
  houseName?: string;
  province?: string;
  city?: string;
  district?: string;
  fullAddress?: string;
}
function requestGraphql(url: string, query: string): Promise<Params> {
  return request(url, 'POST', {
    query,
  });
}

/**
 * App端用户信息
 * @returns
 */
export function appHouseIdList(): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `query{appHouseIdList{
    remark
    version
    userId
    userName
    nickName
    userType
    email
    phonenumber
    sex
    avatar
    wxId
    memberId
    appVersion
    os
    osVersion
    province
    city
    district
    fullAddress
    status
    loginIp
    loginDate
    houseInfo{
      houseId
      houseName
    }
  }}`,
  );
}

export function getChillerOduStatus(sn): Promise<Params> {
  return requestGraphql(
    controlUrl,
    `query {
  oduStateInfoOfChiller(gateway_sn: "${sn}") {
    Comp_A
    Comp_B
    Def_A
    Def_B
    O_online
    Break_Down
    oduSn
    gatewaySn
  }
}`,
  );
}

/**
 * App端用户信息
 * @returns
 */
export function modifyAppUser(params: AppUser): Promise<Params> {
  console.log(`mutation{modifyAppUser(user:{
    ${getParamStr(params)}
  })`);
  return requestGraphql(
    appUrl,
    `mutation{modifyAppUser(user:{
    ${getParamStr(params)}
  })}`,
  );
}

/**
 * 根据住宅id查询住宅详细信息
 * @returns
 */
export function appHouseId(houseId: number): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `query{appHouseId(houseId:${houseId}){
    remark
    houseId
    houseName
    province
    city
    district
    fullAddress
    roomInfo{
      roomId
      orderNum
      roomName
    }
  }}`,
  );
}

/**
 * 查询当前住宅的用户
 * @returns
 */
export function appHouseUserList(houseId: number): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `query{appHouseUserList(houseId:${houseId}){
    userId
    nickName
    isAdmin
    userName
    avatar
  }}`,
  );
}

/**
 * 修改住宅相关信息
 * @returns
 */
export function appHouseEdit(params: HouseInfo): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `mutation{appHouseConfigEdit(house:{
      ${getParamStr(params)}
    })}`,
  );
}

/**
 * 获取分享二维码
 * @returns
 */
export function appShareLink(houseId: number): Promise<Params> {
  return requestGraphql(houseUrl, `query{appShareLink(houseId:${houseId})}`);
}

/**
 * 编辑房间用户
 * @returns
 */
export function appHouseUserNicknameEdit(
  houseId: number,
  userId: number,
  nickName: string,
): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `mutation{appHouseUserNicknameEdit(houseUser:{
    userId:${userId}
    houseId:${houseId}
    nickName:"${nickName}"
  })}`,
  );
}

/**
 * 编辑房间用户
 * @returns
 */
export function appHouseUserDelete(
  houseId: number,
  userId: number,
): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `mutation{appHouseUserDelete(userId:${userId},houseId:${houseId})}`,
  );
}

/**
 * 编辑房间名称
 * @returns
 */
export function appRoomNicknameEdit(
  roomId: number,
  houseId: number,
  roomName: string,
  orderNum: number,
): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `mutation {
  appRoomSort(sort: { houseId: ${houseId}, roomSort: [{ roomId: ${roomId}, orderNum: ${orderNum} }] })
  appRoomNicknameEdit(room: { houseId: ${houseId}, roomId: ${roomId}, roomName: "${roomName}" })
}`,
  );
}

/**
 * 根据住宅id查询天气
 * @returns
 */
export function houseWeather(houseId: number): Promise<Params> {
  if (houseId === null || houseId === undefined) {
    return requestGraphql(
      houseUrl,
      `query{houseWeather{
        humidity
        temp
        temp_high
        temp_low
        aqi
        aqi_describe
        address
      }}`,
    );
  }
  return requestGraphql(
    houseUrl,
    `query{houseWeather(houseId:${houseId}){
      humidity
      temp
      temp_high
      temp_low
      aqi
      aqi_describe
      address
    }}`,
  );
}
/**
 * app用户绑定住宅
 * @param houseId
 * @returns
 */
export function appUserHouseBind(houseId: number): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `mutation{appUserHouseBind(houseId:${houseId})}`,
  );
}

export function getAppVersion(version): Promise<Params> {
  return requestGraphql(
    settingUrl,
    `query {
  getAppVersion(appVersion:"${version}",brandId:2) {
    versionCode
    versionNum
    versionDesc
    appUrl
    createTime
  }
}`,
  );
}

export function getHouseListDM(): Promise<Params> {
  return requestGraphql(
    houseUrl,
    `query{appHouseIdList(filter:[1]){
    houseInfo{
      houseId
      houseName
    }
  }}`,
  );
}