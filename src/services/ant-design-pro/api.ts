// @ts-ignore
/* eslint-disable */
import { request } from '@umijs/max';
import { hostName, signUpUrl } from '@/config/WebConfig';

/** 获取当前的用户 GET /api/currentUser */
export async function currentUser(options?: { [key: string]: any }) {
  return request<{
    data: API.CurrentUser;
  }>(`${hostName}/account/me`, {
    method: 'GET',
    ...(options || {}),
  });
}


export async function updatePass(body: API.LoginParams, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`${hostName}/account/password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

export async function outLogin(options?: { [key: string]: any }) {
  return request<Record<string, any>>(`${hostName}/account/loginOut`, {
    method: 'GET',
    ...(options || {}),
  });
}

/** 登录接口 POST /account/login */
export async function login(body: API.LoginParams, options?: { [key: string]: any }) {
  return request<API.LoginResult>(`${hostName}/account/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/** 登录接口 POST /account/register-after-login */
export async function signUp(body: API.LoginParams, options?: { [key: string]: any }) {
  return request<API.LoginResult>(`${hostName}${signUpUrl}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/** 此处后端没有提供注释 GET /api/notices */
export async function getNotices(options?: { [key: string]: any }) {
  return request<API.NoticeIconList>('/api/notices', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 获取utmConfig列表 GET /utmConfig/_paging */
export async function utmList(
  params: {
    // query
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<API.RuleList>(`${hostName}/utmConfig/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 获取utmConfig列表 GET /utmConfig/_paging */
export async function utmCodeList(params: { text?: string; accessAppid?: string; notId?: string }) {
  return request<API.RuleList>(`${hostName}/utmConfig/listUtmCode`, {
    method: 'POST',
    data: {
      ...(params || {}),
    },
  });
}

export async function productList(
  params: {
    text?: string;
    current?: number;
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<API.RuleList>(`${hostName}/devApp/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}

export async function saveProduct(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/devApp/save`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}

export async function developerAppList(
  params: {
    text?: string;
    current?: number;
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  return productList(params, options);
}

export async function saveDeveloperApp(options?: { [key: string]: any }) {
  return saveProduct(options);
}

/** 获取utmConfig列表 GET /appDetail/_paging */
export async function appList(
  params: {
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
    text?: string;
    accessAppid?: string;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<API.RuleList>(`${hostName}/appDetail/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}


export async function saveApp(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/appDetail/save`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}

export async function updateApp(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/appDetail/update`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}


export async function saveAdConfig(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/utmConfig/save`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}

export async function saveAttributeConfig(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/attributeConfig/save`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}
export async function affiliateNetworksList(
  params: {
    // query
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<API.RuleList>(`${hostName}/affiliateNetworks/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}

export async function saveAffiliateNetworks(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/affiliateNetworks/save`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}
export async function delAffiliateNetworks(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/affiliateNetworks/del?id=${id}`, {
      method: 'POST',
      data: {

      },
    }),
  );
}

export async function saveCopyToUtmReport(options?: { [key: string]: any }) {
  return request<API.RuleListItem>(`${hostName}/utmConfig/saveCopyToUtmReport`, {
    method: 'POST',
    data: {
      ...(options || {}),
    },
  });
}

/** 获取规则列表 GET /api/rule */
export async function rule(
  params: {
    // query
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  return request<API.RuleList>('/api/rule', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 更新规则 PUT /api/rule */
export async function updateRule(options?: { [key: string]: any }) {
  return request<API.RuleListItem>('/api/rule', {
    method: 'POST',
    data: {
      method: 'update',
      ...(options || {}),
    },
  });
}


export async function addRule(options?: { [key: string]: any }) {
  return request<API.RuleListItem>('/api/rule', {
    method: 'POST',
    data: {
      method: 'post',
      ...(options || {}),
    },
  });
}

/** 删除规则 DELETE /api/rule */
export async function removeRule(options?: { [key: string]: any }) {
  return request<Record<string, any>>('/api/rule', {
    method: 'POST',
    data: {
      method: 'delete',
      ...(options || {}),
    },
  });
}

export async function getConfigDetail(encoding?: string) {
  const query = encoding ? `?encoding=${encodeURIComponent(encoding)}` : '';
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/devApp/configDetail${query}`, {
      method: 'GET',
    }),
  );
}

export async function saveConfigDetail(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/devApp/configDetail`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function sendPushApiTest(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/devApp/sendPushApiTest`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function reattributionRulePaging(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/reattributionRule/_paging`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}

export async function reattributionRuleSave(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/reattributionRule/save`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function reattributionRuleDel(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/reattributionRule/del?id=${id}`, {
      method: 'GET',
      data: {

      },
    }),
  );
}
export async function ttUtmAccountPaging(values) {
  values['page'] = values?.current;
  values['size'] = values?.pageSize;
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/ttUtmAccount/_paging`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}


export async function ttUtmAccountSave(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/ttUtmAccount/save`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function ttUtmAccountDel(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/ttUtmAccount/del?id=${id}`, {
      method: 'GET',
      data: {

      },
    }),
  );
}

export async function httpDnsPaging(values) {
  values['page'] = values?.current;
  values['size'] = values?.pageSize;
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/httpDnsConfig/_paging`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}


export async function httpDnsSave(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/httpDnsConfig/save`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function delDomain(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/httpDnsConfig/del?id=${id}`, {
      method: 'GET',
      data: {

      },
    }),
  );
}

export async function httpDnsNowMpv() {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/httpDnsConfig/nowMpv`, {
      method: 'GET',
      data: {

      },
    }),
  );
}



export async function getUtmConfigUtmPartners(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/utmConfig/utmPartners`, {
      method: 'GET',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function delUtmConfig(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/utmConfig/del?id=${id}`, {
      method: 'POST',

    }),
  );
}

export async function getUtmConfigUtmList(utmSource: string, accessAppid?: string) {
  const accessAppidQuery = accessAppid ? `&accessAppid=${encodeURIComponent(accessAppid)}` : '';
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/utmConfig/utmList?utmSource=${utmSource}${accessAppidQuery}`, {
      method: 'GET',
    }),
  );
}

export async function saveUtmConfigUtmList(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/utmConfig/partnerMarketplace`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}

export async function getLicenseList() {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/license/get_list`, {
      method: 'GET',
    }),
  );
}

export async function downloadLicenseList(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/license/get/${id}`, {
      method: 'GET',
    }),
  );
}
export async function getLicense(id) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/license/${id}`, {
      method: 'GET',
    }),
  );
}
export async function saveLicense(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/license/add`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function billInfoSave(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/billInfo/save`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function getBillInfo() {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/billInfo/get`, {
      method: 'GET',
    }),
  );
}

export async function billRecordPage(
  params: {
    // query
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<Record<string, any>>(`${hostName}/billRecord/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}
export async function paymentMethodsPage(
  params: {
    // query
    /** 当前的页码 */
    current?: number;
    /** 页面的容量 */
    pageSize?: number;
  },
  options?: { [key: string]: any },
) {
  params['page'] = params?.current;
  params['size'] = params?.pageSize;
  return request<Record<string, any>>(`${hostName}/paymentMethods/_paging`, {
    method: 'POST',
    data: {
      ...params,
    },
    ...(options || {}),
  });
}
export async function countryRegionList(  params) {
  return request<Record<string, any>>(`${hostName}/countryRegion/list`, {
    method: 'POST',
    data: {
      ...params,
    },

  });
}

export async function createPaymentMethods(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/paymentMethods/add`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function delPaymentMethods(id) {
  if (!id){
    return {};
  }
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/paymentMethods/del?id=${id}`, {
      method: 'POST',
    }),
  );
}
export async function defaultPaymentMethods(id) {
  if (!id){
    return {};
  }
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/paymentMethods/default?id=${id}`, {
      method: 'POST',
    }),
  );
}
export async function getProductPrice(code,interval) {
  if (!code){
    return {};
  }
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/productPrice/getPrice?code=${code}&interval=${interval}`, {
      method: 'GET',
    }),
  );
}
export async function getProduct(viewType) {
  if (!viewType){
    return {};
  }
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/product/get?viewType=${viewType}`, {
      method: 'GET',
    }),
  );
}

export async function createOrder(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/order/create`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function modifyAppID(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/appDetail/modify/appId`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}
export async function reAttribution(values) {
  return tryErrorThenData(
    await request<Record<string, any>>(`${hostName}/utmConfig/reAttribution`, {
      method: 'POST',
      data: {
        ...(values || {}),
      },
    }),
  );
}

function tryErrorThenData(result: any) {
  if (result.success) {
    return result.data;
  }
  throw new Error(result.message);
}
