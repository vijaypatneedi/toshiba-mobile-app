import request, {URLS} from '../../utils/request';

const url = URLS.appUrl;
interface Params {
  success: boolean;
  data: any;
  error: string;
}
interface PhoneMess {
  phonenumber: string;
  code: string;
}
interface PhoneAllMess {
  phonenumber: string;
  smsCode: string;
  password: string;
  passwordConfirm: string;
  captchaCode: string;
}
/**
 * 忘记密码手机验证码获取
 * @returns
 */
export function appResetPwdSendCode(payload: string): Promise<Params> {

  return request(url, 'POST', {
    query: `query {\n appResetPwdSendCode(phonenumber:"${payload}")\n}\n`,
  });
}
/**
 * 忘记密码手机号验证码是否匹配
 * @returns
 */
export function appResetPwdConfirm(payload: PhoneMess): Promise<Params> {
 
  return request(url, 'POST', {
    query: `query {\n appResetPwdConfirm(phonenumber:"${payload.phonenumber}",code:"${payload.code}")\n}\n`,
  });
}
/**
 * 忘记密码手机号和密码修改
 * @returns
 */
export function appResetPwd(payload: PhoneAllMess): Promise<Params> {

  return request(url, 'POST', {
    query: `mutation {\n appResetPwd(user:{phonenumber:"${payload.phonenumber}",smsCode:"${payload.smsCode}",password:"${payload.password}",passwordConfirm:"${payload.passwordConfirm}",captchaCode:"${payload.captchaCode}"})\n}\n`,
  });
}
/**
 * 账号注销
 * @returns
 */
export function appUserDelete(): Promise<Params> {
  return request(url, 'POST', {
    query: `mutation{
  appUserDelete
}`,
  });
}
