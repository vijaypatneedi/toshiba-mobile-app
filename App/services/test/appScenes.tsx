import request, {URLS} from '../../utils/request';

const url = URLS.appScenesUrl; // 4005
const shifuUrl = URLS.shifuUrl; // 4005
const messageUrl = URLS.messageUrl;
interface Params {
  success: boolean;
  data: any;
  error: string;
}

interface ReqAppSceneAddDetailDto {
  roomId: number;
  configInfo: JSON;
}

interface ReqAppSceneAddDto {
  scene_id?: number;
  houseId: number;
  sceneName: string;
  timeType: string;
  endOper:number;
  startTime: string;
  endTime: string;
  weekDay: string;
  roomScene: ReqAppSceneAddDetailDto[];
  executeType?:string;
}
interface ReqAppSceneEditDto {
  sceneId: number;
  houseId: number;
  sceneName: string;
  endOper:number;
  timeType: string;
  startTime: string;
  endTime: string;
  weekDay: string;
  roomScene: ReqAppSceneAddDetailDto[];
}

/**
 * 获取场景列表
 * @returns
 */
export function appSceneList(payload: number): Promise<Params> {
 
  return request(url, 'POST', {
    query: `query {\n appSceneList(houseId:${payload}){
        sceneId
        sceneName
        sceneType
        weekDay
        remark
        version
        status
        createTime
        updateTime
        createBy
        updateBy
        timeType
        startTime
        endTime
        executeType
    }}\n`,
  });
}

/**
 * 获取场景详情
 * @param payload
 * @returns
 */
export function appSceneId(payload: number): Promise<Params> {


  return request(url, 'POST', {
    query: `query {\n appSceneId(sceneId:${payload}){
        sceneId
        sceneName
        sceneType
        weekDay
        endOper
        remark
        version
        createTime
        updateTime
        createBy
        updateBy
        timeType
        startTime
        endTime
        filterRoomIdList
        roomInfo{
            roomId
            roomName
            sceneId
            startEventId
            endEventId
            configInfo
        }
      

    }\n}\n`,
  });
}

/**
 * 添加场景
 * @param payload
 */
export function appSceneAdd(
  payload: ReqAppSceneAddDto,
  roomStr: string,
  status: string,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : '';

  return request(url, 'POST', {
    query: `mutation {\n appSceneAdd(scene:{houseId:${payload.houseId},sceneName:"${payload.sceneName}",timeType:"${payload.timeType}",startTime:"${payload.startTime}",endOper:${payload.endOper},endTime:"${payload.endTime}",weekDay:"${payload.weekDay}"${str}${focusPart}})\n}\n`,
  });
}
/**
 * 修改场景
 * @param payload
 * @returns
 */
export function appSceneEdit(
  payload: ReqAppSceneEditDto,
  roomStr: string,
  status: string,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : ',roomScene:[]';
  return request(url, 'POST', {
    query: `mutation {\n appSceneEdit(scene:{sceneId:${payload.sceneId},houseId:${payload.houseId},sceneName:"${payload.sceneName}",timeType:"${payload.timeType}",endOper:${payload.endOper},startTime:"${payload.startTime}",endTime:"${payload.endTime}",weekDay:"${payload.weekDay}"${str}${focusPart}})\n}\n`,
  });
}
/**
 * 修改场景
 * @param payload
 * @returns
 */
export function appSceneEditTian(
  payload: ReqAppSceneEditDto,
  roomStr: string,
  status: string,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : ',roomScene:[]';
  return request(url, 'POST', {
    query: `mutation {\n appSceneEdit(scene:{sceneId:${payload.sceneId},houseId:${payload.houseId},sceneName:"${payload.sceneName}",${str}${focusPart}})\n}\n`,
  });
}

/**
 * 获取房间设备信息
 * @param payload
 * @returns
 */
export function appSceneRoom(houseId, roomId): Promise<Params> {
  return request(shifuUrl, 'POST', {
    query: `query{appRoomIduList(houseId:${houseId},roomId:${roomId}){
      gatewayInfo{
        gatewayId
        snCode
      }
      iduName
    }}`,
  });
}
/**
 * 删除场景
 * @param sceneId
 * @returns
 */
export function appSceneDelete(sceneId: number): Promise<Params> {
  return request(url, 'POST', {
    query: `mutation{appSceneDelete(sceneId:${sceneId})}`,
  });
}
/**
 * 场景执行
 * @param houseId
 * @param status
 * @param focus
 * @returns
 */
export function appSceneExecute(
  houseId: number,
  status: boolean,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  return request(url, 'POST', {
    query: `mutation{appSceneExecute(sceneId:${houseId},status:${status}${focusPart})}`,
  });
}
/**
 * 获取websocket的code
 * @param houseId
 * @returns
 */
export function appWebsocketMessageCode(houseId: number): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `query{appWebsocketMessageCode(messageId:${houseId})}`,
  });
}

/**
 * 获取websocket的code
 * @param houseId
 * @returns
 */
export function appWebsocketHouseCode(houseId: number): Promise<Params> {
  return request(shifuUrl, 'POST', {
    query: `query{appWebsocketHouseCode(houseId:${houseId})}`,
  });
}

/**
 * 获取websocket的code
 *
 * @returns
 */
export function appWebsocketMessage(): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `query{generateCode}`,
  });
}

/**
 * 获取websocket的code
 * @param houseId
 * @returns
 */
export function appWebsocketGatewayCode(gatewayId: number): Promise<Params> {
  return request(
    shifuUrl,
    'POST',
    {
      query: `query{appWebsocketGatewayCode(gatewayId:${gatewayId})}`,
    }
  );
}
/**
 * 检测appodu
 * @param houseId
 * @returns
 */
export function appOduCheck(gatewayId: number,channel:number): Promise<Params> {
  return request(
    shifuUrl,
    'POST',
    {
      query: `mutation{appOduCheck(odu:{gatewayId:${gatewayId},channel:${channel}})}`,
    }
  );
}
/**
 * 获取wifi websocket的code
 * @param sn
 * @returns
 */
export function appWebsocketWithOutOAuth(sn: string): Promise<Params> {
  return request(
    shifuUrl,
    'POST',
    {
      query: `query{appWebsocketWithOutOAuth(gatewaySn:"${sn}")}`,
    }
  );
}

/**
 * 获取Odu参数
 * @param houseId
 * @returns
 */
export function appOduParam(gatewaySn: string): Promise<Params> {


  return request(
    shifuUrl,
    'POST',
    {
      query: `query {
  appOduParam(gatewaySn: "${gatewaySn}") {
    odu
    O_num
    I_num
  }
}`,
    },
    true,
  );
}

/**
 * 维修入口
 * @param houseId
 * @returns
 */
export function appMaintainerEntry(gatewaySn: string): Promise<Params> {
  return request(
    shifuUrl,
    'POST',
    {
      query: `query{appMaintainerEntry(gatewaySn:"${gatewaySn}"){
      idu
      odu
      O_num
      I_num
      iduUpdateTime
      oduUpdateTime
      gatewayUpdateTime
    }}`,
    },
    true,
  );
}

/**
 * 确认升级
 * @param houseId
 * @returns
 */
export function otaHandle(houseId: number,status:string): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation{otaHandle(messageId:${houseId},status:"${status}")}`,
  });
}

/**
 * 埋点记录接口
 * @param 
 * @returns
 */
export function createUserBehavior(params): Promise<Params> {

  const formattedParams = params.map(param => {
    return `{
      user_id: "${param.user_id}",
      phonenumber: "${param.phonenumber}",
      phone_model: "${param.phone_model}",
      visit_page: "${param.visit_page}",
      user_behavior: ${param.user_behavior},
      usage_function: "${param.usage_function}",
      operation_target: "${param.operation_target}",
      usage_count: ${param.usage_count}
    }`;
  }).join(",");
  
  return request(URLS.shadowUrl, 'POST', {
    query: `mutation{createUserBehavior(userBehaviorList:[${formattedParams}])}`,
  });
}

/**
 * 场景重置
 * @param houseId
 * @returns
 */
export function appSceneReset(gatewaySn: number): Promise<Params> {
  return request(
    url,
    'POST',
    {
      query: `mutation{appSceneReset(sceneId:${gatewaySn}){
      sceneName
      timeType
      sceneType
      status
      startTime
      endTime
    
      endOper
      weekDay
      roomInfo{
            roomId
            roomName
           
            configInfo
        }
    }}`,
    },
    false,
  );
}


/**
 * 添加联动场景
 * @param payload
 */
export function appSceneAddV2(
  payload: ReqAppSceneAddDto,
  roomStr: string,
  force?: boolean,
  sceneConditionAddParams?:string,
): Promise<Params> {
  console.log(sceneConditionAddParams);
  
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : '';
  const str2 = sceneConditionAddParams && sceneConditionAddParams !== ']' ? `,sceneConditionAddParams:${sceneConditionAddParams}` : '';
  return request(url, 'POST', {
    query: `mutation {\n appSceneAddV2(params:{houseId:${payload.houseId},sceneName:"${payload.sceneName}",timeType:"${payload.timeType}",startTime:"${payload.startTime}",endOper:${payload.endOper},endTime:"${payload.endTime}",weekDay:"${payload.weekDay}"${str}${str2}${focusPart}})\n}\n`,
  });
}
/**
 * 修改联动场景
 * @param payload
 */
export function appSceneEditV2(
  payload: ReqAppSceneAddDto,
  roomStr: string,
  force?: boolean,
  sceneConditionAddParams?:string,
): Promise<Params> {
  console.log(sceneConditionAddParams);
  
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : '';
  const str2 = sceneConditionAddParams && sceneConditionAddParams !== ']' ? `,sceneConditionAddParams:${sceneConditionAddParams}` : '';
  return request(url, 'POST', {
    query: `mutation {\n appSceneEditV2(params:{scene_id:${payload.scene_id},houseId:${payload.houseId},sceneName:"${payload.sceneName}",timeType:"${payload.timeType}",startTime:"${payload.startTime}",endOper:${payload.endOper},endTime:"${payload.endTime}",weekDay:"${payload.weekDay}"${str}${str2}${focusPart}})\n}\n`,
  });
}

/**
 * 联动场景一键执行添加场景
 * @param payload
 */
export function appSceneAddOne(
  payload: ReqAppSceneAddDto,
  roomStr: string,

  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  const str = roomStr !== '' ? `,roomScene:${roomStr}` : '';

  return request(url, 'POST', {
    query: `mutation {\n appSceneAdd(scene:{houseId:${payload.houseId},sceneName:"${payload.sceneName}",timeType:"${payload.timeType}",startTime:"${payload.startTime}",endOper:${payload.endOper},endTime:"${payload.endTime}",weekDay:"${payload.weekDay}",executeType:"${payload.executeType}"${str}${focusPart}})\n}\n`,
  });
}
/**
 * 获取idu错误列表
 * @param houseId 
 * @returns 
 */
export function iduErrorListFetch(gatewaySn: string){
  return request(shifuUrl, 'POST', {
    query: `query {\n iduErrorListFetch(params:{gateway_sn:"${gatewaySn}"}){error_code_string}}\n`,
  });
}

/**
 * 更新配网的chiller
 * @param houseId 
 * @returns 
 */
export function oduEditById(oduId: number,snCode:string,channel:number,devName:string){
  return request(shifuUrl, 'POST', {
    query: `mutation {\n oduEditById(odu:{
      oduId:${oduId}
      snCode:"${snCode}"
      channel:${channel}
      devName:"${devName}"
    })\n}\n`,
  });
}