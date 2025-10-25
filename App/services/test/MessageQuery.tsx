import request, {URLS} from '../../utils/request';

const urlShi = URLS.shifuUrl; // 4001
const addUrl = URLS.addUrl; // 4000
const messageUrl = URLS.messageUrl; // 4002
interface Params {
  success: boolean;
  data: any;
  error: string;
}

/**
 * 消息的列表
 * @returns
 */
export function appMessageList(params: any): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `query {appMessageList(reqMessageDto:{pageNum:${params.pageNum},pageSize:${params.pageSize},delFlag:"${params.delFlag}"})\n{
        createTime
        updateTime
        createBy
        updateBy
        remark
        version
        messageId
        userId
        messageTitle
        messageType
        messageCode
        messageContent
        extendInfo
        status
      }
    }`,
  });
}

/**
 * 消息详情的信息
 * @returns
 */
export function appMessage(payload: number): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `query {appMessage(messageId:${payload})\n{
        createTime
        updateTime
        createBy
        updateBy
        remark
        version
        messageId
        userId
         messageTitle
        messageType
        messageCode
        messageContent
        extendInfo
        status
        }
      }`,
  });
}

/**
 * 消息详情的信息
 * @returns
 */
export function appMessageRead(payload: number, temp: string): Promise<Params> {
  const result = (temp === '2')? `mutation {appMessageRead(messageId:${payload})\n
       
      }` :`mutation {appMessageRead(messageId:${payload},applyStatus:"${temp}")\n
       
      }`

  return request(messageUrl, 'POST', {
    query: result,
  });
}

/**
 * 邀请接口功能
 * @returns
 */
export function appMessageHouseAdd(
  payload: number,
  temp: number,
  finilly: number,
): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation {appMessageHouseAdd(shareUserId:${payload},houseId:${temp},shareId:${finilly})\n
       
      }`,
  });
}

/**
 * 扫一扫的功能
 * @returns
 */
export function appShareDecodeLink(payload: string): Promise<Params> {


  return request(addUrl, 'POST', {
    query: `query {appShareDecodeLink(token:${payload}){ \n houseName \n shareBy \n houseId \n userId \n }\n
     
    }`,
  });
}

/**
 * 解绑网关
 * @param payload
 * @returns
 */
export function appHouseGatewayUnbind(payload: number): Promise<Params> {
  return request(urlShi, 'POST', {
    query: `mutation {appHouseGatewayUnbind(houseId:${payload})\n
    }`,
  });
}
/**
 * 删除消息
 * @param payload
 * @returns
 */
export function appMessageDel(payload: number): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation {appMessageDel(messageId:${payload})\n
    }`,
  });
}

/**
 * 一键全读
 * @param payload
 * @returns
 */
export function appMessageReadAll(): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation {appMessageReadAll\n
    }`,
  });
}

/**
 * 消息详情的信息
 * @returns
 */
export function appMessageOneRead(payload: number): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation {appMessageRead(messageId:${payload},applyStatus:"1")\n
       
      }`,
  });
}

/**
 * 消息详情的信息
 * @returns
 */
export function appMessageOneReadHome(payload: number): Promise<Params> {
  return request(messageUrl, 'POST', {
    query: `mutation {appMessageRead(messageId:${payload},applyStatus:"1",alertFlag:"1")\n
       
      }`,
  });
}

/**
 * 消息详情的信息
 * @returns
 */
export function appHouseServiceList(payload: number): Promise<Params> {
  return request(addUrl, 'POST', {
    query: `query {
  appHouseServiceList(houseId: ${payload}) {
    serviceName
    serviceCode
  }
}`,
  });
}
