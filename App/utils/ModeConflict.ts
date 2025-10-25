
interface ConfigValue {
  [key: string]: string;
}

interface HiddenValue {
  [key: string]: string;
}

interface ModelCase {
  values?: string[];
  nextKey?: string;
  fetchType?: string;
  cases?: ModelCase[];
  configValue?: ConfigValue;
  hiddenValue?: HiddenValue;
}

interface ModelTree extends ModelCase {
  nextKey?: string;
  fetchType?: string;
  cases?: ModelCase[];
}

interface StateInfo {
  [key: string]: any;  // 修改为any类型，因为状态值可能是数字或字符串
}

interface ReturnValue {
  configValue?: ConfigValue;
  hiddenValue?: HiddenValue;
}

export async function parseLinkageModels(modelTree: ModelTree, snCode: string, houseId: number, roomId,gatewayStateInfoListMore): Promise<ReturnValue> {
  // 如果没有nextKey，说明是叶子节点，直接返回configValue和hiddenValue

  if (!modelTree.nextKey) {  
    console.log({
        configValue: modelTree.configValue,
        hiddenValue: modelTree.hiddenValue
    });
    
    return {
      configValue: modelTree.configValue,
      hiddenValue: modelTree.hiddenValue
    };
  }

  // 获取对应的状态值
  let stateValue: any;
  
  if (modelTree.fetchType === 'gateway-state') {
    try {
  
      const stateInfo: StateInfo = JSON.parse(gatewayStateInfoListMore?.extra_info || '{}');
      stateValue = stateInfo[modelTree.nextKey];
    } catch (error) {
      console.error('获取网关状态失败:', error);
      return {};
    }
  } else if (modelTree.fetchType === 'idu-info') {
    // TODO: 实现idu-info的获取逻辑
    // 这里需要调用appIduRoomList或iduStateInfo接口
    try {
        
        // const res = await getHomeScreenListByRoom(houseId,roomId);
        const stateInfo: StateInfo = JSON.parse(roomId?.extraInfoStr || '{}');
        
        stateValue = stateInfo[modelTree.nextKey];
      } catch (error) {
        console.error('获取idu状态失败:', error);
        return {};
      }

  }
 
  
  // 如果没有cases，返回当前节点的值
  if (!modelTree.cases) {
    return {
      configValue: modelTree.configValue,
      hiddenValue: modelTree.hiddenValue
    };
  }
 
  // 确保stateValue是字符串类型用于比较
  const stateValueStr = stateValue?.toString() || '';
  
  
  // 查找匹配的case
  let matchedCase = modelTree.cases.find(caseItem => {
   
    return caseItem?.values?.includes(stateValueStr);
  }); 

 
  
  // 如果找到匹配的case，继续递归解析
  if (matchedCase) {
    return await parseLinkageModels(matchedCase, snCode,houseId,roomId,gatewayStateInfoListMore);
  }

  // 如果没有匹配的case，返回当前节点的值
  return {
    configValue: modelTree.configValue,
    hiddenValue: modelTree.hiddenValue
  };
}
  