function formatValue(value) {
  return typeof value === 'number' ? value : JSON.stringify(value);
}

function formatParamStr(item, value, index, length) {
  let result = '';
  if (index > 0 && index !== length) {
    result += '\n ';
  }
  if (item === 'current') {
    result += 'pageNum:' + value;
  } else if (item === 'params') {
    result += 'params:{\n ' + getParamStr(value) + ' \n}';
  } else {
    result += item + ':' + value;
  }
  return result;
}

export function getParamStr(params) {
  if (params === undefined || params === null) {
    return '';
  }

  let paramStr: string = '';

  const keys = Object.keys(params as object);
  keys.forEach((item, index) => {
    if (params[item] !== null && params[item] !== undefined) {
      const value = formatValue(params[item]);
      paramStr += formatParamStr(item, value, index, keys.length);
    }
  });
  return paramStr;
}

export function getIduMode(modeNum: string) {
  switch (modeNum) {
    case '0':
      return 'Auto';
    case '1':
      return 'Wind';
    case '2':
      return 'Cold';
    case '3':
      return 'Warm';
    case '4':
      return 'Dry';
    case '5':
      return 'Heat';
    case '6':
      return 'WarmHeat';
    default:
      return 'Cold';
  }
}

export function getOduMode(modeNum: string) {
  switch (modeNum) {
    case '0':
      return '关机';
    case '1':
      return '制冷';
    case '2':
      return '制热';
    case '3':
      return '制热水';
    case '4':
      return '制冷+制热水';
    case '5':
      return '制热+制热水';
  }
}

export function convertTemperature(temp, type: 'c' | 'f', step: '1.0' | '0.5') {
  if (temp === null || temp === undefined || temp === '') {
    return '';
  }
  temp = parseInt(temp, 10);
  let newTemp = 0;
  if (type === 'c') {
    newTemp = ((temp - 32) * 5) / 9;
  } else {
    newTemp = (temp * 9) / 5 + 32;
  }
  const trunc = Math.trunc(newTemp);
  const digits = newTemp % 1;
  if (step === '0.5') {
    if (digits < 0.33) {
      return trunc;
    } else if (digits < 0.66) {
      return trunc + 0.5;
    } else {
      return trunc + 1;
    }
  } else {
    if (digits < 0.5) {
      return trunc;
    } else {
      return trunc + 1;
    }
  }
}

export const modeName = {
  Auto: '自动',
  Wind: '送风',
  Cold: '制冷',
  Warm: '制热',
  Dry: '除湿',
  Heat: '地暖',
  WarmHeat: '制热+地暖',
  RH: '舒适除湿'
};

export const funTable = {
  Eco: 'aux_eco',
  EHeat: 'aux_elec',
  Force: 'aux_force',
  Light: 'aux_light',
  Mute: 'aux_silent',
  Sleep: 'aux_sleep',
  WindX: 'aux_swingi',
  WindY: 'aux_swingo',
  Fresh: 'fresh',
};

//模式与中文对应表
export const modeType = {
  auto: {mode: 'Auto', name: '自动'},
  fan: {mode: 'Wind', name: '送风'},
  cool: {mode: 'Cold', name: '制冷'},
  heat: {mode: 'Warm', name: '制热'},
  dehumidify: {mode: 'Dry', name: '除湿'},
  floorMode: {mode: 'Heat', name: '地暖'},
  floorHeatMode: {mode: 'WarmHeat', name: '制热+地暖'},
  'lowtemp_dry':{mode: 'RH',name:'舒适除湿'}
};

export const modeTypeTian = {
  auto: {mode: 'Auto', name: '自动'},
  fan: {mode: 'Wind', name: '送风'},
  cool: {mode: 'Cold', name: '空调制冷'},
  heat: {mode: 'Warm', name: '空调制热'},
  dehumidify: {mode: 'Dry', name: '除湿'},
  floorMode: {mode: 'Heat', name: '地暖'},
  floorHeatMode: {mode: 'WarmHeat', name: '制热+地暖'},
  'lowtemp_dry':{mode: 'RH',name:'舒适除湿'}
};

//功能对应表
export const funType = {
  Eco: 'ecoModel',
  EHeat: 'elecModel',
  Force: 'forceModel',
  Light: 'lightModel',
  Mute: 'silentModel',
  Sleep: 'sleepModel',
  WindX: 'swingInModel',
  WindY: 'swingOutModel',
  Fresh:'fresh'
};

export const settingConvert = str => {
  if (
    [
      'auto',
      'fan',
      'cool',
      'heat',
      'dehumidify',
      'floorMode',
      'floorHeatMode',
      'lowtemp_dry'
    ].includes(str)
  ) {
    return modeType[str];
  } else {
    return null;
  }
};
export const settingConvertTian = str => {
  if (
    [
      'auto',
      'fan',
      'cool',
      'heat',
      'dehumidify',
      'floorMode',
      'floorHeatMode',
      'lowtemp_dry'
    ].includes(str)
  ) {
    return modeTypeTian[str];
  } else {
    return null;
  }
};

export const weekDay = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const ODU_DATA_ID = {
  O_hp: 'Unit horsepower',
  O_hpAll: 'Parallel ODU horsepower',
  O_model: 'ODU Model',
  O_err: 'Fault',
  O_pro1: 'Protection',
  O_pro2: 'Fault protection',
  Od_err: 'Drive fault',
  O_mode: 'Mode',
  AC_v: 'AC voltage',
  dp: 'High-pressure',
  sp: 'Low-pressure',
  comp_A: 'Compressor A',
  comp_B: 'Compressor B',
};

export const M_IDU_DATA_ID = {
  I_type: 'Model',
  Aux_onoff__idcb: 'Switch',
  I_mode: 'Mode',
  i_size: 'Horsepower',
  dip_sw: 'DIP Switch',
  I_ver: 'Software version',
  I_e2: 'Parameter version',
  I_fan: 'Fan',
  T_set: 'TempSet',
  AuxFun: 'Auxiliary',
  I_err: 'Fault',
  I_pro: 'Protection',
  T_room: 'Room temp',
  I_T2: 'T2',
  I_T2B: 'T2B',
  I_need: 'Energy requirements',
  exv: 'PMV',
  fanrpm: 'DC Fan speed',
};

export const M_ODU_DATA_ID = {
  O_hp: 'Unit horsepower',
  O_hpAll: 'Parallel ODU horsepower',
  O_pri: 'Mode priority',
  O_mute: 'Silent mode',
  O_pre: 'Static pressure mode',
  I_vip: 'VIP address',
  t2b_a: 'T2B condition A',
  t2b_b: 'T2B condition B',
  O_eco: 'ECO mode',
  df_max: 'Maximum defrosting time',
  df_t3: 'Temperature exit condition of defrost T3',
  I_dro_tim: 'Allowable time of IDU dropout',
  I_dro_num: 'Allowable number of IDU dropout',
  t2bAdj: 'T2B correction',
  OdA_ver: 'Driver A version',
  OdB_ver: 'Driver B version',
  OdA_id: 'Drive A model',
  OdB_id: 'Drive B model',
  O_ver: 'Software version',
  O_e2: 'Parameter version',
  O_sw1: 'DIP Switch 1 ',
  O_sw2: 'DIP Switch 2',
  O_sw3: 'DIP Switch 3',
  O_sw4: 'DIP Switch 4',
  O_sw5: 'DIP Switch 5',
  O_sw6: 'DIP Switch 6',
  O_sw7: 'DIP Switch 7',
  O_sw8: 'DIP Switch 8',
  O_sw9: 'DIP Switch 9',
  O_sw10: 'DIP Switch 10',
  O_model: 'ODU Model',
  df_way: 'Defrost entry method',
  O_type: 'ODU Type',
  O_pow: 'Horsepower range',
  O_part: 'Number of fan&presses',
  O_err: 'Fault',
  O_pro1: 'Protection',
  O_pro2: 'Fault protection',
  Od_err: 'Drive fault',
  O_sta: 'Special operating status',
  O_mode: 'Mode',
  O_fan: 'Fan',
  I_Aneed: 'Total capacity requirements',
  adj_need: 'Revised capacity requirements',
  AC_v: 'AC voltage',
  t2_avg: 'T2/T2B Average',
  cond_t: 'Cooler temperature',
  T4: 'Environment temperature',
  dt_A: 'Exhaust temperature A',
  dt_B: 'Exhaust temperature B',
  Tcoola: 'Temperature of refrigerant heating panel inlet A',
  Tcoolb: 'Temperature of refrigerant heating panel inlet B',
  T_cond: 'Condenser outlet temperature',
  T_plate: 'Refrigerant radiating pipe temperature',
  dp: 'High-pressure',
  sp: 'Low-pressure',
  comp_A: 'Compressor A',
  comp_B: 'Compressor B',
  DC_A: 'DC bus bar A',
  DC_B: 'DC bus bar B',
  cur_A: 'Primary side current of inverter A',
  cur_B: 'Primary side current of inverter B',
  O_onNum: 'Number of ODU turned on',
  O_onPow: 'Total horsepower of ODU turned on',
  O_need: 'Actual output energy requirements',
  sh: 'Main passing heat',
  Od_tA: 'Inverter module A temperature',
  Od_tB: 'Inverter module B temperature',
  exv2lim: 'Auxiliary valve adjustment range',
  cur_A2: 'Inverter A current (secondary side)',
  cur_B2: 'Inverter B current (secondary side)',
  Hzlim: 'Frequency limiting setting',
  clr: 'Outdoor cleaning mode status',
  tgtHz1: 'Target frequency 1',
  tgtHz2: 'Target frequency 2',
  tgtHz3: 'Target frequency 3',
  tgt_f1: 'Target speed 1',
  tgt_f2: 'Target speed 2',
  tgt_f3: 'Target speed 3',
  tgt_f4: 'Target speed 4',
  exv1: 'EXV1',
  exv2: 'EXV2',
  exv3: 'EXV3',
  exv4: 'EXV4',
  bv1: 'Electrical ball valve 1',
  bv2: 'Electrical ball valve 2',
  sv_out: 'Solenoid valve',
  meter: 'electricity meter',
  dp_temp: 'High pressure pressure saturation temperature',
  sp_temp: 'Low pressure pressure saturation temperature',
  st_A: 'Inspiratory temperature A',
  st_B: 'Inspiratory temperature B',
  oil_A: 'Oil temperature A',
  oil_B: 'Oil temperature B',
  st_sh: 'Inspiratory passing heat',
};
export const M_ODU_DATA_ID_VWV = {
  O_ver: 'Software version',
  O_sn:'EOL_SN',
  O_chiller:'CHILLER',
  O_build:'BUILD_INFO',
  chille_feat1:'CHILLER_FEATURE1',
  chille_feat2:'CHILLER_FEATURE2',
  eeprom:'DRV_EEPROM',
  O_err1: 'OVRD_SUM1',
  O_err2: 'OVRD_SUM2',
  O_err3: 'OVRD_SUM3',
  O_alam1:'OVRD_SUM1',
  O_alam2:'OVRD_SUM2',
  O_alam3:'OVRD_SUM3',
  O_alam4:'OVRD_SUM4',
  O_alam5:'OVRD_SUM5',
  alm_l:'ALM_LEVEL',
  O_mode: 'Mode',
  I_Aneed: 'Total capacity requirements',
  O_set_p: 'SETPOINT',
  sys_pid: 'SYS_PID',
  dt: 'DT',
  st: 'ST',
  dp: 'DP',
  sp: 'SP',
  ewt: 'EWT',
  lwt: 'LWT',
  deft: 'DEFT',
  oat: 'OAT',
  sh_st: 'SH_ST',
  sh_dt: 'SH_DT',
  sh_stpnt: 'SH_STPNT',
  evap_temp: 'EVAPTEMP',
  cond_temp: 'CONDTEMP',
  eco_in: 'ECO_INT',
  eco_out: 'ECO_OUT',
  eco_ssh: 'ECO_SSH',
  comp_cap: 'COMP_CAP',
  di: 'DI_INPUT',
  do: 'DO_OUT',
  sys_stat: 'SYS_STAT',
  m_mode: 'MODE_M',
  m_start: 'STARTUP_M',
  m_shutdown: 'SHUTDOWN_M',
  m_defrost: 'DEFROST_M',
  m_antifree: 'ANTIFREE_M',
  m_pump: 'PUMP_M',
  vir_dt: 'VIR_DT',
  en_sw: 'ENABLE_SWITCH',
  m_vs: 'VS_EXV_M',
  exv1: 'EXV_MSM',
  exv2: 'EVI_MSM',
  vs_comp: 'VS_COMP',
  cp_freq: 'CP_FREQ',
  vs_m: 'VS_CP_M',
  vs_ext: 'VS_CP_EXT',
  def_entry: 'DEF_ENTRY',
  def_exit: 'DEF_EXIT',
  cp_ac_v: 'CP_AC_VOLT',
  cp_ac_a: 'CP_AC_A',
  cp_amps: 'CP_AMPS',
  pfc_temp: 'PFC_THERMO',
  ipm_temp: 'IPM_TEMP',
  m_fan: 'VS_FAN_M',
  vs_fan1: 'VS_FAN2',
  fan1_msm: 'FAN1_MSM',
  fan2_msm: 'FAN2_MSM',
  rec_man: 'REC_MANUAL',
  vs_pump: 'VS_PUMP',
  freq_pnmp: 'PUMP_MSM',
  def_need: 'DEF_NEED',
  stop_min: 'STOP_MIN',
  work_min: 'WORK_MIN',
  vir_dt_res: 'VIR_DTRES',
  cap_m: 'CAPACITY_M',
  vir_dp: 'VIR_DP',
  on_tmr: 'CP_ON_TMR',
  on_cnt: 'CP_ON_CNT',
  fan_cnt: 'FAN_CAP',
  comp_cmd: 'COMP_SPD_CMD',
  exv_cmd: 'EXV_CMD',
  fan_cmd: 'VSFAN_CMD',
  exv1_step: 'EXV1STEP',
  exv2_step: 'EXV2STEP',
  exv3_step: 'EXV3STEP',
  rec_arg1: 'REC_ARG1',
  rec_arg2: 'REC_ARG2',
}
export const M_ODU_DATA_ID_VWV_CH = {
  O_ver: '软件版本',
  O_sn:'SN,每台机组12个寄存器',
  O_chiller:'机型标识',
  O_build:'软件版本信息',
  // chille_feat1:'机型特性1',
  // chille_feat2:'机型特性2',
  eeprom:'驱动 EEPROM信息',
  O_err1: '故障',
  // O_err2: '告警标识2',
  // O_err3: '告警标识3',
  // O_alam1:'当前报警1',
  // O_alam2:'当前报警2',
  // O_alam3:'当前报警3',
  // O_alam4:'当前报警4',
  // O_alam5:'当前报警5',
  alm_l:'单机报警等级',
  O_mode: '外机运行模式（制冷制热模式）',
  I_Aneed: '室内机总能需',
  O_set_p: '目标水温设定',
  sys_pid: '系统能需比',
  dt: '排气温度',
  st: '吸气温度',
  dp: '排气压力',
  sp: '吸气压力',
  ewt: '进水水温',
  lwt: '出水水温',
  deft: '除霜盘管温度',
  oat: '环境(翅片)温度',
  sh_st: '吸气过热度',
  sh_dt: '排气过热度',
  sh_stpnt: '吸气过热度设定',
  evap_temp: '蒸发温度',
  cond_temp: '冷凝温度',
  eco_in: '经济器进口温度',
  eco_out: '经济器出口温度',
  eco_ssh: '经济器过热度',
  comp_cap: '压缩机加载量',
  di: '主板DI输入',
  do: '主板DO输出',
  sys_stat: '系统状态',
  m_mode: '模式FSM',
  m_start: '开机FSM',
  m_shutdown: '停机FSM',
  m_defrost: '除霜FSM',
  m_antifree: '防冻FSM',
  m_pump: '水泵FSM',
  vir_dt: '排气温度(预测)',
  en_sw: '使能开关',
  m_vs: 'EXVFSM',
  exv1: 'EXV1加载量',
  exv2: 'EXV2加载量',
  vs_comp: '目标频率',
  cp_freq: '压缩机频率',
  vs_m: '压缩机FSM',
  vs_ext: '压缩机FSM',
  def_entry: '除霜触发FSM',
  def_exit: '除霜退出FSM',
  cp_ac_v: '驱动输出电压',
  cp_ac_a: '交流输入电流',
  cp_amps: '直流输出电流',
  pfc_temp: 'PFC温度',
  ipm_temp: 'IPM温度',
  m_fan: '风机FSM',
  vs_fan1: '风机2目标',
  fan1_msm: '风机1转速',
  fan2_msm: '风机2转速',
  rec_man: '记录手动操作',
  vs_pump: '变频泵目标',
  freq_pnmp: '变频泵频率',
  def_need: '除霜需求',
  stop_min: '停机时长',
  work_min: '开机时长',
  vir_dt_res: '排气温度(预测)',
  cap_m: '能需计算FSM',
  vir_dp: '排气压力(预测)',
  on_tmr: '开机累计时长',
  on_cnt: '启停累计次数',
  fan_cnt: '风机加载量',
  comp_cmd: 'COMPcmd',
  exv_cmd: 'EXVcmd',
  fan_cmd: 'FANcmd',
  exv1_step: 'EXV1开度',
  exv2_step: 'EXV2开度',
  exv3_step: 'EXV3开度',
  rec_arg1: '记录手动操作集1',
  rec_arg2: '记录手动操作集2',
};
export const M_IDU_DATA_ID_VWV = {
  I_type: 'Model',
  Aux_onoff__idcb: 'Switch',
  I_mode: 'Mode',
  i_size: 'Horsepower',
  dip_sw: 'DIP Switch',
  I_ver: 'Software version',
  I_e2: 'Parameter version',
  I_fan: 'Fan',
  T_set: 'TempSet',
  AuxFun: 'Auxiliary',
  I_err: 'Fault',
  I_pro: 'Protection',
  T_room: 'Room temp',
  I_T2: 'T2',
  I_T2B: 'T2B',
  I_need: 'Energy requirements',
  exv: 'PMV',
  fanrpm: 'DC Fan speed',
};
export const M_IDU_DATA_ID_VWV_CH = {
    Aux_onoff__idcb: '开关',
    T_set: '温度设置',
    T_room: '室内机房间温度',
    I_mode: '工作模式',
    I_fan: '风速',
    lock_R: '锁定功能',
    I_err: '故障',
    I_type: '室内机型号',
    // hum: '湿度值',
    // co2: '二氧化碳',
    // hcho: '甲醛检测值',
    // tvoc: 'TVOC',
    // I_sterilize: '设置除菌',
    // I_dbg_i: '内机调试参数编号',
    // I_dbg_v: '内机调试参数值',
    // I_need: '室内机能需求',
    I_ver: '软件版本',
    // pm25: 'PM2.5',
    I_alm: '室内机复位室外机故障',
    relay: '室内机继电器标识',
}
export const KEY_TO_SYSTEM_CN = {
  idu_num: '内机台数',
  lost_idu_num: '通讯失联室内机',
  odu_num: '外机台数',
  O_online: '室外从机联网标识',
  // online2: '内机(16-32)联网标识',
  // online1: '内机(1-15)联网标识',
  // online4: '内机(49-64)联网标识',
  // online3: '内机(33-48)联网标识',
  // online6: '内机(80-96)联网标识',
  // online5: '内机(65-79)联网标识',
  // online8: '内机(114-128)联网标识',
  // online7: '内机(97-113)联网标识',
  rst_cfg: '复位系统配置菜单成出厂默认值',
  rst_all: '恢复机型所有参数至出厂默认值',
  heat_opt: '配置第三方热源选项',
  mb_band: '配置第三方楼宇Modbus通讯波特率',
  en_2pump: '配置是否启用二次泵',
  en_coexst: '配置SLK300与WIFI设备并存',
  idu_cnt: '配置需联网的室内机总数',
  mb_addr: '配置与上位机通讯Modbus地址',
  gas_boiler: '手动操作燃气锅炉DO12',
  S_onoff: '系统开关(状态)',
  S_set_mode: '设置冷热模式',
  S_set_alm: '复位报警',
  S_wt: '选控进水或出水温度',
  S_cool: '设定制冷温度',
  S_heat: '设定制热温度',
  S_state: '系统运行状态',
  S_mode: '系统模式(状态)',
  S_alm: '系统故障(状态)',
  S_size: '系统制冷量制热量',
  T_set_p: '目标水温设定',
  S_ewt: '系统进水水温',
  S_lwt: '系统出水水温',
  S_oat: '系统环境温度',
  S_cap: '系统加载百分比',
  S_pump: '水泵输出百分比',
  S_pid: '能力输出百分比',
  O_fault: '工作异常室外机及其故障代码',
};

export const KEY_TO_SYSTEM_CN_Unit = {
  idu_num: 'number',
  lost_idu_num: 'number',
  odu_num: 'number',
  O_online: 'number',
  online2: 'number',
  online1: 'number',
  online4: 'number',
  online3: 'number',
  online6: 'number',
  online5: 'number',
  online8: 'number',
  online7: 'number',
  rst_cfg: 'switch',
  rst_all: 'switch',
  heat_opt: 'select',
  mb_band: 'select',
  en_2pump: 'select',
  en_coexst: 'select',
  idu_cnt: 'selectObject',
  mb_addr: 'selectObject',
  gas_boiler: 'number',
  S_onoff: 'switch',
  S_set_mode: 'select',
  S_set_alm: 'select',
  S_wt: 'select',
  S_cool: 'temperature',
  S_heat: 'temperature',
  S_state: 'number',
  S_mode: 'number',
  S_alm: 'number',
  S_size: 'number',
  T_set_p: 'number',
  S_ewt: 'number',
  S_lwt: 'number',
  S_oat: 'number',
  S_cap: 'number',
  S_pump: 'number',
  S_pid: 'number',
  O_fault: 'number',
};
export const M_IDU_DATA_ID_VWV_CH_Unit = {
  Aux_onoff__idcb: 'switch',
  T_set: 'temperature',
  T_room: 'string',
  I_mode: 'select',
  I_fan: 'selectMutli',
  lock_R: 'select',
  I_err: 'number',
  I_type: 'string',
  hum: 'string',
  co2: 'string',
  hcho: 'string',
  tvoc: 'string',
  I_sterilize: 'select',
  I_dbg_i: 'input',
  I_dbg_v: 'input',
  I_need: 'string',
  I_ver: 'string',
  pm25: 'string.5',
  I_alm: 'string',
  relay: 'string',
};
export const KEY_TO_SYSTEM_CN_Unit_title = {
  

  heat_opt: '第三方热源',
  mb_band: '第三方楼宇Modbus通讯波特率',
  en_2pump: '是否启用二次泵',
  en_coexst: 'SLK300与WIFI设备并存',
  idu_cnt: '需联网的室内机总数',
  mb_addr: '与上位机通讯Modbus地址',
  gas_boiler: '手动操作燃气锅炉DO12',
  S_set_mode: '设置冷热模式',
  S_set_alm: '复位报警',
  S_wt: '选控进水或出水温度',
  S_cool: '设定制冷温度',
  S_heat: '设定制热温度',
  I_mode: '工作模式',
  I_fan: '风速',
  I_lock: '锁定功能',
  I_sterilize: '设置除菌',
  I_dbg_i: '内机调试参数编号',
  I_dbg_v: '内机调试参数值',
};

export const KEY_TO_SYSTEM_SH_CN = {
 
  O_mode: '外机运行模式（制冷制热模式）',
 
  O_set_p: '目标水温设定',

  dt: '排气温度',
  st: '吸气温度',
  dp: '排气压力',
  sp: '吸气压力',
  ewt: '进水水温',
  lwt: '出水水温',
  deft: '除霜盘管温度',
  oat: '环境(翅片)温度',
  sh_st: '吸气过热度',
  sh_dt: '排气过热度',
  sh_stpnt: '吸气过热度设定',
  evap_temp: '蒸发温度',
  cond_temp: '冷凝温度',
  eco_in: '经济器进口温度',
  eco_out: '经济器出口温度',
  eco_ssh: '经济器过热度',
  comp_cap: '压缩机加载量',
  cp_freq: '压缩机频率',
 
  cp_ac_v: '驱动输出电压',
  cp_ac_a: '交流输入电流',
  cp_amps: '直流输出电流',
  pfc_temp: 'PFC温度',
  ipm_temp: 'IPM温度',
 
  vs_fan1: '风机1目标',
  vs_fan2: '风机2目标',
  fan1_msm: '风机1转速',
  fan2_msm: '风机2转速',

  vs_pump: '变频泵目标',
  freq_pnmp: '变频泵频率',
  def_need: '除霜需求',
  stop_min: '停机时长',
  work_min: '开机时长',
 
  on_tmr: '开机累计时长',
  on_cnt: '启停累计次数',


  exv1_step: 'EXV1开度',
  exv2_step: 'EXV2开度',
  exv3_step: 'EXV3开度',

};

export const DATA_ID = {
  odu_num: 'O_num',
  idu_num: 'I_num',
  Aux_onoff__idcb: 'Switch',
  I_mode: 'Mode',
  I_fan: 'Fan',
  T_set: 'TempSet',
  AuxFun: 'Auxiliary',
  I_type: 'Model',
  i_size: 'Horsepower',
  dip_sw: 'DIP Switch',
  I_ver: 'Software version',
  I_e2: 'Parameter version',
  I_err: 'Fault',
  I_pro: 'Protection',
  T_room: 'Room temp',
  I_T2: 'T2',
  I_T2B: 'T2B',
  I_need: 'Energy requirements',
  exv: 'PMV',
  fanrpm: 'DC Fan speed',
  O_hp: 'Unit horsepower',
  O_hpAll: 'Parallel ODU horsepower',
  O_pri: 'Mode priority',
  O_mute: 'Silent mode',
  O_pre: 'Static pressure mode',
  I_vip: 'VIP address',
  t2b_a: 'T2B condition A',
  t2b_b: 'T2B condition B',
  O_eco: 'ECO mode',
  df_max: 'Maximum defrosting time',
  df_t3: 'Temperature exit condition of defrost T3',
  I_dro_tim: 'Allowable time of IDU dropout',
  I_dro_num: 'Allowable number of IDU dropout',
  t2bAdj: 'T2B correction',
  OdA_ver: 'Driver A version',
  OdB_ver: 'Driver B version',
  OdA_id: 'Drive A model',
  OdB_id: 'Drive B model',
  O_ver: 'Software version',
  O_e2: 'Parameter version',
  O_sw1: 'DIP Switch 1 ',
  O_sw2: 'DIP Switch 2',
  O_sw3: 'DIP Switch 3',
  O_sw4: 'DIP Switch 4',
  O_sw5: 'DIP Switch 5',
  O_sw6: 'DIP Switch 6',
  O_sw7: 'DIP Switch 7',
  O_sw8: 'DIP Switch 8',
  O_sw9: 'DIP Switch 9',
  O_sw10: 'DIP Switch 10',
  O_model: 'ODU Model',
  df_way: 'Defrost entry method',
  O_type: 'ODU Type',
  O_pow: 'Horsepower range',
  O_part: 'Number of fan&presses',
  O_err: 'Fault',
  O_pro1: 'Protection',
  O_pro2: 'Fault protection',
  Od_err: 'Drive fault',
  O_sta: 'Special operating status',
  O_mode: 'Mode',
  O_fan: 'Fan',
  I_Aneed: 'Total capacity requirements',
  adj_need: 'Revised capacity requirements',
  AC_v: 'AC voltage',
  t2_avg: 'T2/T2B Average',
  cond_t: 'Cooler temperature',
  T4: 'Environment temperature',
  dt_A: 'Exhaust temperature A',
  dt_B: 'Exhaust temperature B',
  Tcoola: 'Temperature of refrigerant heating panel inlet A',
  Tcoolb: 'Temperature of refrigerant heating panel inlet B',
  T_cond: 'Condenser outlet temperature',
  T_plate: 'Refrigerant radiating pipe temperature',
  dp: 'High-pressure',
  sp: 'Low-pressure',
  comp_A: 'Compressor A',
  comp_B: 'Compressor B',
  DC_A: 'DC bus bar A',
  DC_B: 'DC bus bar B',
  cur_A: 'Primary side current of inverter A',
  cur_B: 'Primary side current of inverter B',
  O_onNum: 'Number of ODU turned on',
  O_onPow: 'Total horsepower of ODU turned on',
  O_need: 'Actual output energy requirements',
  sh: 'Main passing heat',
  Od_tA: 'Inverter module A temperature',
  Od_tB: 'Inverter module B temperature',
  exv2lim: 'Auxiliary valve adjustment range',
  cur_A2: 'Inverter A current (secondary side)',
  cur_B2: 'Inverter B current (secondary side)',
  Hzlim: 'Frequency limiting setting',
  clr: 'Outdoor cleaning mode status',
  tgtHz1: 'Target frequency 1',
  tgtHz2: 'Target frequency 2',
  tgtHz3: 'Target frequency 3',
  tgt_f1: 'Target speed 1',
  tgt_f2: 'Target speed 2',
  tgt_f3: 'Target speed 3',
  tgt_f4: 'Target speed 4',
  exv1: 'EXV1',
  exv2: 'EXV2',
  exv3: 'EXV3',
  exv4: 'EXV4',
  bv1: 'Electrical ball valve 1',
  bv2: 'Electrical ball valve 2',
  sv_out: 'Solenoid valve',
  meter: 'electricity meter',
  dp_temp: 'High pressure pressure saturation temperature',
  sp_temp: 'Low pressure pressure saturation temperature',
  st_A: 'Inspiratory temperature A',
  st_B: 'Inspiratory temperature B',
  oil_A: 'Oil temperature A',
  oil_B: 'Oil temperature B',
  st_sh: 'Inspiratory passing heat',
};

export const DATA_UNIT = {
  TempSet: '\u2103',
  Horsepower: 'HP',
  'Room temp': '\u2103',
  T2: '\u2103',
  T2B: '\u2103',
  PMV: 'Step',
  'DC Fan speed': 'RPM',
  'Unit horsepower': 'HP',
  'Parallel ODU horsepower': 'HP',
  'Maximum defrosting time': 'min',
  'Temperature exit condition of defrost T3': '\u2103',
  'Allowable time of IDU dropout': 'min',
  'AC voltage': 'V',
  'T2/T2B Average': '\u2103',
  'Cooler temperature': '\u2103',
  'Environment temperature': '\u2103',
  'Exhaust temperature A': '\u2103',
  'Exhaust temperature B': '\u2103',
  'Temperature of refrigerant heating panel inlet A': '\u2103',
  'Temperature of refrigerant heating panel inlet B': '\u2103',
  'Condenser outlet temperature': '\u2103',
  'Refrigerant radiating pipe temperature': '\u2103',
  'High-pressure': 'MPa',
  'Low-pressure': 'MPa',
  'Compressor A': 'Hz',
  'Compressor B': 'Hz',
  'DC bus bar A': 'V',
  'DC bus bar B': 'V',
  'Primary side current of inverter A': 'A',
  'Primary side current of inverter B': 'A',
  'Total horsepower of ODU turned on': 'HP',
  'Main passing heat': '\u2103',
  'Inverter module A temperature': '\u2103',
  'Inverter module B temperature': '\u2103',
  'Inverter A current (secondary side)': 'A',
  'Inverter B current (secondary side)': 'A',
  'Target speed 1': 'RPM',
  'Target speed 2': 'RPM',
  'Target speed 3': 'RPM',
  'Target speed 4': 'RPM',
  EXV2: 'Step',
  EXV3: 'Step',
  EXV4: 'Step',
  EXV1: 'Step',
  'Electrical ball valve 1': 'Step',
  'Electrical ball valve 2': 'Step',
  'electricity meter': 'kWh',
  'High pressure pressure saturation temperature': '\u2103',
  'Low pressure pressure saturation temperature': '\u2103',
  'Inspiratory temperature A': '\u2103',
  'Inspiratory temperature B': '\u2103',
  'Oil temperature A': '\u2103',
  'Oil temperature B': '\u2103',
  'Inspiratory passing heat': '\u2103',
};

export const IDU_ERR = {
  I_err__E0: 'E0',
  I_err__E1: 'E1',
  I_err__E2: 'E2',
  I_err__E3: 'E3',
  I_err__E4: 'E4',
  I_err__E5: 'E5',
  I_err__E6: 'E6',
  I_err__E7: 'E7',
  I_err__E8: 'E8',
  I_err__E9: 'E9',
  I_err__EA: 'EA',
  I_err__EB: 'EB',
  I_err__EC: 'EC',
  I_err__ED: 'ED',
  I_err__EE: 'EE',
  I_err__EF: 'EF',
  I_pro__P0: 'P0',
  I_pro__P1: 'P1',
  I_pro__P2: 'P2',
  I_pro__P3: 'P3',
  I_pro__P4: 'P4',
  I_pro__P5: 'P5',
  I_pro__P6: 'P6',
  I_pro__P7: 'P7',
  I_pro__P8: 'P8',
  I_pro__P9: 'P9',
  I_pro__PA: 'PA',
  I_pro__PB: 'PB',
  I_pro__PC: 'PC',
  I_pro__PD: 'PD',
  I_pro__PE: 'PE',
  I_pro__PF: 'PF',
};

export const modeColor = {
  disable: [
    {stop: '0%', color: 'rgba(208, 213, 219, 1)'},
    {stop: '100%', color: 'rgba(208, 213, 219, 1)'},
  ],
  Cold: [
    {stop: '0%', color: 'rgba(214, 243, 255, 1)'},
    {stop: '100%', color: 'rgba(15, 180, 255, 1)'},
  ],
  Auto: [
    {stop: '0%', color: 'rgba(255, 199, 200, 1)'},
    {stop: '100%', color: 'rgba(229, 31, 28, 1)'},
  ],
  Wind: [
    {stop: '0%', color: 'rgba(213, 239, 239, 1)'},
    {stop: '100%', color: 'rgba(104, 200, 199, 1)'},
  ],
  Warm: [
    {stop: '0%', color: 'rgba(255, 199, 200, 1)'},
    {stop: '100%', color: 'rgba(229, 31, 28, 1)'},
  ],
  RH: [
    {stop: '0%', color: 'rgba(214, 243, 255, 1)'},
    {stop: '100%', color: 'rgba(15, 180, 255, 1)'},
  ],
  Dry: [
    {stop: '0%', color: 'rgba(216, 235, 246, 1)'},
    {stop: '100%', color: 'rgba(100, 180, 225, 1)'},
  ],
  Heat: [
    {stop: '0%', color: 'rgba(254, 213, 169, 1)'},
    {stop: '100%', color: 'rgba(250, 150, 40, 1)'},
  ],
  WarmHeat: [
    {stop: '0%', color: 'rgba(252, 196, 137, 1)'},
    {stop: '100%', color: 'rgba(255, 106, 105, 1)'},
  ],
  Hen: [
    {stop: '0%', color: '#D8EBF6'},
    {stop: '100%', color: '#64B4E1'},
  ],
};

export const dataX = ['-30deg','-20deg', '-10deg', '0deg', '10deg', '20deg','30deg'];
export const dataXNew = [
 -30,
 -20,
 -10,
  0,
  10,
  20,
  30,
];

export const dataY = [
  '-90deg',
  '-67.5deg',
  '-45deg',
  '-22.5deg',
  '-0deg',
 
];

export const dataYNew = [
 -90,
 -67.5,
 -45,
 -22.5,
  0,
];
