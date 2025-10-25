import request, {URLS} from '../../utils/request';
import {getParamStr} from '../../utils/util';

const {shifuUrl, controlUrl, shadowUrl, houseUrl, messageUrl} = URLS;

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
 * 录入室外主机序列号
 * @param payload
 * @returns
 */
export function appOduListTian(gatewayId: number): Promise<Params> {
  return request(
    shifuUrl,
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
 * atw室外机状态
 * @param payload
 * @returns
 */
export function atwOduListStatus(sn: string): Promise<Params> {
  return request(controlUrl, 'POST', {
    query: `query {
  oduStateInfoOfAtw(gateway_sn: "${sn}") {
    onLineNum
    oduTotal
    oduStates {
      oduName
      odu_mode
    }
  }
}`,
  });
}

export function appGatewayMoreParamsListTempToken(
  gatewaySn: number,
): Promise<Params> {
  return request(
    shifuUrl,
    'POST',
    {
      query: `query{
      appGatewayMoreParamsList(params:{gateway_sn:"${gatewaySn}"}){
        extra_info
      }
    }`,
    },
    true,
  );
}
