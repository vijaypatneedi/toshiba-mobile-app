import request, {URLS} from '../../utils/request';
import { getParamStr } from '../../utils/util';

const url = URLS.appUrl; // 3000
const urlShi = URLS.shifuUrl; // 4001
const addUrl = URLS.addUrl; // 4000
const controlUrl = URLS.controlUrl; // 4003
const shadowUrl = URLS.shadowUrl; // 4004
const proGramUrl = URLS.proGramUrl;
const settingUrl = URLS.settingUrl;
const newUrl = URLS.appNewUrl;
const appV2Url = URLS.appV2Url;
interface Params {
  success: boolean;
  data: any;
  error: string;
}

interface NumberPass {
  phonenumber: string;
  maintainerPassword: string;
}
interface HouseAddParams {
  sn: string;
  provinceMaintainer: string;
  cityMaintainer: string;
  districtMaintainer: string;
  fullAddressMaintainer: string;
}
interface OduEditParams {
  snCode: string;
  oduId: number;
}

interface RoomMess {
  roomName: string;
  iduId: number;
  gatewayId: number;
  snCode: string;
  iType: string;
}
interface RoomPerMess {
  houseId: number;
  houseName: string;
  province: string;
  city: string;
  district: string;
  fullAddress: string;
}

interface RoomPersHomeMess {
  roomName: string;
  iduId: number;
  gatewayId: number;
  snCode: string;
}

interface RoomPersHomeMessDevice {
  roomName: string;
  iduId: number;
  snCode: string;
  iType: string;
}

interface RoomPersHomeDevice {
  iType: string;
  iduId: number;
  snCode: string;
  iduName: string;
}

interface ControlParams {
  gatewaySn: string;
  deviceSn: string;
  onOff: number;
  mode:number;
  fan:number;
}

/**
 * 师傅配网和维修师傅配网
 * @returns
 */
export function appMaintainerLogin(payload: NumberPass): Promise<Params> {
  return request(newUrl, 'POST', {
    query: `mutation {\n appMaintainerLogin(reqLoginDto:{needEncrypt:true,phonenumber:"${payload.phonenumber}",maintainerPassword:"${payload.maintainerPassword}"})\n{\n token \n maintainerType}}\n`,
  });
}

/**
 * 扫描二维码的实现
 */
export function appHouseGateway(
  payload: string,
  temp: boolean,
): Promise<Params> {
  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appHouseGateway(snCode:"${payload}")\n{\n gatewayId \n snCode
      houseInfo{
        provinceMaintainer
        cityMaintainer
        districtMaintainer
        fullAddressMaintainer
        houseId
        province
        city
        district
        houseName
        fullAddress
      }
        channel
        sModule
    }}\n`,
    },
    temp,
  );
}
/**
 * 录入住宅信息
 * @param payload
 * @returns
 */
export function appHouseAdd(payload: HouseAddParams): Promise<Params> {


  return request(
    addUrl,
    'POST',
    {
      query: `mutation {\n appHouseAdd(house:{sn:"${payload.sn}",provinceMaintainer:"${payload.provinceMaintainer}",cityMaintainer:"${payload.cityMaintainer}",districtMaintainer:"${payload.districtMaintainer}",fullAddressMaintainer:"${payload.fullAddressMaintainer}"})\n}\n`,
    },
    true,
  );
}

/**
 * 选择主odu
 * @param payload
 * @returns
 */
export function appOduMain(
  payload: string,
  gatewayId: number,
): Promise<Params> {
  

  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appOduMain(sn:"${payload}",gatewayId:${gatewayId}){
      snCode
      oduId
      createBy 
      createTime
      mainFlag
      remark
      version
      oduName
      updateTime
      createBy
      updateBy
      
    }\n}\n`,
    },
    true,
  );
}

/**
 * 录入室外主机序列号
 * @param payload
 * @returns
 */
export function appOduList(
  payload: string,
  gatewayId: number,
): Promise<Params> {
  

  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appOduList(sn:"${payload}",gatewayId:${gatewayId})\n{
        snCode
        oduId
        createBy 
        createTime
        mainFlag
        remark
        version
        oduName
        updateTime
        createBy
        updateBy
        logicCode
        sModule
        
        }}\n`,
    },
    true,
  );
}

export function appOduListMore(
  payload: string,
  gatewayId: number,
): Promise<Params> {
  

  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appOduList(sn:"${payload}",gatewayId:${gatewayId})\n{
        snCode
        oduId
        createBy 
        createTime
        mainFlag
        remark
        version
        oduName
        updateTime
        createBy
        updateBy
        logicCode
        sModule
        extraInfoStr
        }}\n`,
    },
    false,
  );
}

/**
 * odu绑定房间
 * @param payload
 * @returns
 */
export function oduBindRoom(
  payload: number,
  gatewayId: string,
): Promise<Params> {
 

  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n oduBindRoom(odu:{oduId:${payload},oduName:"${gatewayId}"})}\n`,
    },
    true,
  );
}

/**
 * 录入室外主机序列号
 * @param payload
 * @returns
 */
export function appOduListTian(
  gatewayId: number,
): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appOduList(gatewayId:${gatewayId})\n{
        snCode
        oduId
        createBy 
        createTime
        mainFlag
        remark
        version
        oduName
        updateTime
        createBy
        updateBy
        logicCode
         sModule
         
        }}\n`,
    },
    false,
  );
}
/**
 * odu绑定房间
 * @param payload
 * @returns
 */
export function oduBindRoomTian(
  payload: number,
  gatewayId: string,
): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n oduBindRoom(odu:{oduId:${payload},oduName:"${gatewayId}"})}\n`,
    },
    false,
  );
}
/**
 * 修改室外机的序列号
 * @param payload
 */
export function appOduEdit(payload: OduEditParams,channel:number): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appOduEdit(odu:{oduId:${payload.oduId},snCode:"${payload.snCode}",channel:${channel}})\n}\n`,
    },
    true,
  );
}
/**
 * 获取idu列表
 * @param payload
 * @returns
 */
export function appIduList(payload: number,pageNum:number,pageSize:number): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appIduList_v2(param:{gatewayId:${payload},pageNum:${pageNum},pageSize:${pageSize}})\n{
      data{
            snCode
        iduId
        createBy 
        createTime
        remark
        version
        iduName
        modelInfoStr
        updateTime
        updateBy
        iduType
        iType
        roomInfo{
          roomId
          roomName
        }
          isFloorHeat
      }
        total
    
      }}\n`,
    },
    true,
  );
}

/**
 * 检测是否idu配置完成
 * @param payload
 * @returns
 */
export function appIduCompleteValidate(payload: number): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appIduCompleteValidate(gatewayId:${payload})\n}\n`,
    }
  );
}

/**
 * 修改房间名称
 * @param payload
 * @returns
 */
export function appIduBindRoom(payload: RoomMess): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appIduBindRoom(room:{roomName:"${payload.roomName}"},idu:{iduId:${payload.iduId},gatewayId:${payload.gatewayId},snCode:"${payload.snCode}",iType:"${payload.iType}"})\n}\n`,
    },
    true,
  );
}

/**
 * 修改用户的房间名称
 * @param payload
 * @returns
 */
export function appHouseEdit(payload: RoomPerMess): Promise<Params> {


  return request(
    addUrl,
    'POST',
    {
      query: `mutation{appHouseConfigEdit(house:{
        ${getParamStr(payload)}
      })}`,
    },
    false,
  );
}

/**
 * app用户绑定住宅
 * @param payload
 * @returns
 */
export function appUserHouseBind(payload: RoomPerMess): Promise<Params> {

  return request(
    addUrl,
    'POST',
    {
      query: `mutation {\n userHouseBind(houseId:${payload})\n}`,
    },
    true,
  );
}

/**
 * 获取用户idu列表
 * @param payload
 * @returns
 */
export function appHouseIduList(payload: number): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appHouseIduList(houseId:${payload})\n{
      
         snCode
        iduId
        createBy 
        createTime
        remark
        version
        iduName
        updateTime
        updateBy
        iduType
        iType
        I_onoff
        roomInfo{
          roomId
          roomName
        }
        gatewayInfo{
          snCode
        }
        isFloorHeat
     
       
      }}\n`,
    },
    false,
  );
}
/**
 * 获取用户idu列表
 * @param payload
 * @returns
 */
export function appHouseIduList_v2(payload: number,pageNum:number,pageSize:number): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appHouseIduList_v2(param:{houseId:${payload},pageNum:${[pageNum]},pageSize:${pageSize}})\n{
      data{
         snCode
        iduId
        createBy 
        createTime
        remark
        version
        iduName
        updateTime
        updateBy
        iduType
        iType
        modelInfoStr
        I_onoff
        roomInfo{
          roomId
          roomName
        }
        gatewayInfo{
          snCode
        }
          isFloorHeat
      }
        total
       
      }}\n`,
    },
    false,
  );
}

/**
 * 修改用户房间名称
 * @param payload
 * @returns
 */
export function appHouseIduBindRoom(
  payload: RoomPersHomeMess,
): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appHouseIduBindRoom(room:{roomName:"${payload.roomName}"},idu:{iduId:${payload.iduId},snCode:"${payload.snCode}"})\n}\n`,
    },
    false,
  );
}

/**
 * 修改用户房间名称
 * @param payload
 * @returns
 */
export function appIduEdit(payload: RoomPersHomeDevice): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appIduEdit(idu:{iType:"${payload.iType}",iduId:${payload.iduId},iduName:"${payload.iduName}",snCode:"${payload.snCode}"})\n}\n`,
    },
    false,
  );
}

/**
 * 查询设备状态
 */

export function iduStateQuery(payload: string): Promise<Params> {
  return request(
    controlUrl,
    'POST',
    {
      query: `query {\n iduStateQueryV2(gatewaySn:"${payload}"){
          gatewaySn,
          iduName,
          I_onoff,
          flick
          extraInfo
        }\n}\n`,
    },
    false,
  );
}

/**
 * 设备控制
 */
export function controlShadow(payload: ControlParams): Promise<Params> {


  return request(
    shadowUrl,
    'POST',
    {
      query: `mutation {\n controlShadow(param:{gatewaySn:"${payload.gatewaySn}",deviceSn:"${payload.deviceSn}",onOff:${payload.onOff},mode:${payload.mode},fan:${payload.fan}})\n}\n`,
    },
    false,
  );
}

/**
 * 修改用户房间名称
 * @param payload
 * @returns
 */
export function appHouseIduBindRoomDevice(
  payload: RoomPersHomeMessDevice,
): Promise<Params> {


  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n appHouseIduBindRoom(room:{roomName:"${payload.roomName}"},idu:{iduId:${payload.iduId},snCode:"${payload.snCode}",iType:"${payload.iType}"})\n}\n`,
    },
    false,
  );
}

/**
 * 初始化
 * @param payload
 * @returns
 */
export function init(payload: number): Promise<Params> {
  return request(
    urlShi,
    'POST',
    {
      query: `mutation {\n init(houseId:${payload})}\n`,
    },
    false,
  );
}


/**
 * 查询主odu
 * @param payload
 * @returns
 */
export function appOduMainQuery(
  gatewayId: number,
): Promise<Params> {

  return request(
    urlShi,
    'POST',
    {
      query: `query {\n appOduMain(gatewayId:${gatewayId}){
      snCode
      oduId
      createBy 
      createTime
      mainFlag
      remark
      version
      oduName
      updateTime
      createBy
      updateBy
      
    }\n}\n`,
    },
    true,
  );
}



/**
 * 固件版本信息查询
 * @param payload
 * @returns
 */
export function firmwareInfo(
  houseId: number,
): Promise<Params> {

  return request(
    settingUrl,
    'POST',
    {
      query: `query{
  firmwareInfo(houseId:${houseId}){
    oduName
    oVer
    gateway {
      snCode
    }
    }
}`,
    },
    false,
  );
}

/**
 * 固件版本信息查询
 * @param payload
 * @returns
 */
export function checkForUpdates(
  gatewaySn: string,
  deviceName:string,
): Promise<Params> {

  return request(
    proGramUrl,
    'POST',
    {
      query: `query{
  checkForUpdates(gatewaySn:"${gatewaySn}",deviceName:"${deviceName}"){
    messageId
    userId
    messageTitle
    messageType
    messageCode
    messageContent
    extendInfo
    status
    delFlag
    }
}`,
    },
    false,
  );
}

/**
 * 网关信号查询
 * @param payload
 * @returns
 */
export function FlowtAndSignal(
  gatewaySn: string,
): Promise<Params> {

  return request(
    shadowUrl,
    'POST',
    {
      query: `query{
  FlowtAndSignal(gateway_sn:"${gatewaySn}"){
    rssi

    }
}`,
    },
    false,
  );
}