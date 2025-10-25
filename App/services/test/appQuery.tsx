import request, {URLS} from '../../utils/request';

const url = URLS.appUrl;
const newUrl = URLS.appNewUrl;
interface Params {
  success: boolean;
  data: any;
  error: string;
}
interface PhoneMess {
  phonenumber: string;
  smsCode: string;
}
interface PhoneMessNew {
  phonenumber: string;
  smsCode: string;
  appVersion: string;
  os: string;
  osVersion: string;
  code: string;
  registerID?: string;
}
interface PhoneAllMess {
  phonenumber: string;
  smsCode: string;
  password: string;
  passwordConfirm: string;
  captchaCode: string;
}
interface PhoneAllNewMess {
  phonenumber: string;
  nickName: string;
  sex: string;
  province: string;
  city: string;
  district: string;
  passport: string;
  password: string;
  fullAddress: string;
  email: string;
  appVersion: string;
  os: string;
  osVersion: string;
  avatar: string;
}
interface UploadProps {
  filename: string;
  base64Data: string;
}
/**
 * 注册手机验证码获取
 * @returns
 */
export function appUserSendSMSCode(payload: string): Promise<Params> {

  return request(url, 'POST', {
    query: `query {\n appRegistrySendSMSCode(phonenumber:"${payload}")\n}\n`,
  });
}
/**
 * 注册手机号验证码是否匹配
 * @returns
 */
export function appUserRegistryPhone(payload: PhoneMess): Promise<Params> {
  
  return request(url, 'POST', {
    query: `query {\n appRegistryPhone(phonenumber:"${payload.phonenumber}",smsCode:"${payload.smsCode}",brand:"toshiba")\n}\n`,
  });
}
/**
 * 注册手机号和密码
 * @returns
 */
export function appUserPwdConfirm(payload: PhoneAllMess): Promise<Params> {

  return request(url, 'POST', {
    query: `query {\n appRegistryPwdConfirm(user:{phonenumber:"${payload.phonenumber}",smsCode:"${payload.smsCode}",password:"${payload.password}",passwordConfirm:"${payload.passwordConfirm}",captchaCode:"${payload.captchaCode}",brand:"toshiba"})\n{\n passport}\n}\n`,
  });
}
/**
 * 登陆方式-手机号密码
 * @returns
 */
export function appPwdLogin(payload: PhoneMessNew): Promise<Params> {
 
  return request(newUrl, 'POST', {
    query: `mutation {\n appPwdLogin(reqLoginDto:{needEncrypt:true,phonenumber:"${payload.phonenumber}",password:"${payload.smsCode}",appVersion:"${payload.appVersion}",os:"${payload.os}",osVersion:"${payload.osVersion}",code:"${payload.code}",registrationId:"${payload.registerID}"})\n{\n token}\n}\n`,
  });
}
/**
 * 注册信息修改
 * @returns
 */
export function appUserRegistry(payload: PhoneAllNewMess): Promise<Params> {

  return request(url, 'POST', {
    query: `mutation {\n appRegistry(user:{phonenumber:"${payload.phonenumber}",nickName:"${payload.nickName}",sex:"${payload.sex}",province:"${payload.province}",city:"${payload.city}",district:"${payload.district}",passport:"${payload.passport}",password:"${payload.password}",fullAddress:"${payload.fullAddress}",email:"${payload.email}",os:"${payload.os}",osVersion:"${payload.osVersion}",appVersion:"${payload.appVersion}",avatar:"${payload.avatar}",brand:"toshiba"})\n}\n`,
  });
}

/**
 * 登陆方式-手机号验证码发送
 * @returns
 */
export function appLoginSendSmsCode(payload: string): Promise<Params> {
  
  return request(url, 'POST', {
    query: `query {\n appLoginSendSmsCode(phonenumber:"${payload}",brand:"toshiba")\n}\n`,
  });
}

/**
 * 登陆方式-手机号验证码
 * @returns
 */
export function appSmsLogin(payload: PhoneMess): Promise<Params> {

  return request(url, 'POST', {
    query: `mutation {\n appSmsLogin(reqLoginDto:{phonenumber:"${payload.phonenumber}",smsCode:"${payload.smsCode}"})\n{\n token}\n}\n`,
  });
}

/**
 * 手机号获取图形验证码
 * @returns
 */
export function appLoginPictureCode(payload: string): Promise<Params> {
  return request(newUrl, 'POST', {
    query: `query {\n appLoginPictureCode(phonenumber:"${payload}")\n{\n bigImage, \n smallImage, \n success, \n}\n}\n`,
  });
}

/**
 * 手机上传图片
 * @returns
 */
export function uploadFileFromBase64(payload: UploadProps): Promise<Params> {
  return request(url, 'POST', {
    query: `mutation {\n uploadFileFromBase64(filename:"${payload.filename}",base64Data:"${payload.base64Data}")\n{\n Location, \n ETag, \n Key, \n Bucket \n}\n}\n`,
  });
}

/**
 * 获取手机上传图片地址
 */
export function getUserAvatarUploadUrl(payload: string): Promise<Params> {
  return request(url, 'POST', {
    query: `query {\n getUserAvatarUploadUrl(filename:"${payload}")\n{\n url, \n s3Filename, \n key, \n originFilename \n}\n}\n`,
  });
}

export function getDownloadUrl(payload: string): Promise<Params> {
  return request(url, 'POST', {
    query: `query {\n getDownloadUrl(key:"${payload}")\n{\n url \n}\n}\n`,
  });
}
/**
 * 手机下载图片
 * @returns
 */
export function downloadFile(payload: string): Promise<Params> {
  return request(url, 'POST', {
    query: `query {\n downloadFile(key:"${payload}")\n}\n`,
  });
}

/**
 * 手机校验注册
 * @returns
 */
export function appCheckPhone(payload: string): Promise<Params> {
  return request(url, 'POST', {
    query: `query {\n appCheckPhone(phonenumber:"${payload}")\n}\n`,
  });
}

/**
 * 手机校验注册
 * @returns
 */
export function appLoginPictureCodeIs(
  payload: string,
  smsCode: string,
): Promise<Params> {
  return request(newUrl, 'POST', {
    query: `query {\n appLoginPictureCodeIs(phonenumber:"${payload}",smsCode:"${smsCode}")\n}\n`,
  });
}

/**
 * 手机校验注册
 * @returns
 */
export function appLogout(
  appVersion: string,
  os: string,
  osVersion:string,
  // registrationId:string,
): Promise<Params> {
  return request(newUrl, 'POST', {
    query: `mutation {\n appLogout(info:{appVersion:"${appVersion}",os:"${os}",osVersion:"${osVersion}"})\n}\n`,
  });
}
