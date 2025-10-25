import request, {URLS} from '../../utils/request';
import {getParamStr} from '../../utils/util';

const {appScenesUrl} = URLS;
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
 * 获取room定时器
 * @returns
 */
export function getRoomTimer(
  houseId: number,
  roomId: number | null,
  pageNum: number | null,
): Promise<Params> {
  if (pageNum !== null) {
    return requestGraphql(
      appScenesUrl,
      `query {
    appRoomTimerList(timer:{houseId:${houseId},pageSize:15,pageNum:${pageNum}}) {
      total
      data {
        timerId
        roomId
        roomInfo{
          roomName
          roomId
        }
        weekDay
        endTime
        startTime
        timeType
        status
        timerName
        configInfo
      }
    }
  }`,
    );
  }
  return requestGraphql(
    appScenesUrl,
    `query {
  appRoomTimerList(timer:{houseId:${houseId},roomId:${roomId}}) {
    total
    data {
      timerId
      roomId
      configInfo
      weekDay
      endTime
      startTime
      timeType
      status
      timerName
    }
  }
}`,
  );
}

/**
 * 获取room定时器
 * @returns
 */
export function getTimerRoom(houseId: number): Promise<Params> {
  return requestGraphql(
    appScenesUrl,
    `query{appRoomTimerList(houseId:${houseId}){
    roomId
    roomName
}}`,
  );
}

/**
 * 新增room定时器
 * @returns
 */
export function addRoomTimer(params, config, force?: boolean): Promise<Params> {
  console.log(`mutation{appTimerAdd(timer:{
    ${getParamStr(params)}
    configInfo:${config}
})}`);
  const focusPart = force !== undefined ? `,force:${force}` : '';
  return requestGraphql(
    appScenesUrl,
    `mutation{appTimerAdd(timer:{
    ${getParamStr(params)}
    configInfo:${config}
    ${focusPart}
})}`,
  );
}

/**
 * 修改room定时器
 * @returns
 */
export function editRoomTimer(
  params,
  config,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';
  return requestGraphql(
    appScenesUrl,
    `mutation{appTimerEdit(timer:{
    ${getParamStr(params)}
    configInfo:${config}
    ${focusPart}
})}`,
  );
}

/**
 * 删除room定时器
 * @returns
 */
export function deleteRoomTimer(id: number): Promise<Params> {
  return requestGraphql(
    appScenesUrl,
    `mutation{appTimerDelete(timerId:${id})}`,
  );
}

/**
 * 开关room定时器
 * @returns
 */
export function switchRoomTimer(
  id: number,
  status: boolean,
  force?: boolean,
): Promise<Params> {
  const focusPart = force !== undefined ? `,force:${force}` : '';

  return requestGraphql(
    appScenesUrl,
    `mutation{
  appTimerExecute(timerId:${id},status:${status}${focusPart})
}`,
  );
}
