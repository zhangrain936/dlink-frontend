import {useRequest, useTimeout} from 'ahooks';
import styles from './index.less';
import {getUtmConfigUtmList, saveUtmConfigUtmList} from '@/services/ant-design-pro/api';
import {
  ModalForm,
  PageContainer,
  ProForm,
  ProFormRadio,
  ProFormSegmented,
  ProFormSwitch,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import React, {useEffect, useRef, useState} from 'react';
import {FormGroup, FormLabelR, FormLabelT, FormTitle} from '@/components/Title';
import useUrlState from '@ahooksjs/use-url-state';
import {Button, Divider, Form, message, Modal} from 'antd';
import AdsChannel from '@/pages/Settings/AdsChannel';
import classNames from 'classnames';
import GlobalConfigStyles from "../../Settings/GlobalConfig.less";
import {CopyToClipboard} from "react-copy-to-clipboard";
import {CheckOutlined, CopyOutlined} from "@ant-design/icons";
import {FormattedMessage} from "@umijs/max";
import EditOutlined from "@ant-design/icons/es/icons/EditOutlined";
import DeleteOutlined from "@ant-design/icons/es/icons/DeleteOutlined";
import {ttUtmAccountDel, ttUtmAccountPaging, ttUtmAccountSave} from "../../../services/ant-design-pro/api";
import QuestionCircleOutlined from "@ant-design/icons/es/icons/QuestionCircleOutlined";

const MSG = message;

const link = {
  APPLOVIN: {
    click: 'https://click.deeplink.dev/click/<appid>?dl_uid={DID}&advertising_id={IDFA}&idfa={IDFA}&clickid={EVENT_ID}&pid=applovin&dl_siteid={APP_ID}&dl_channel={AD_TYPE}&c={AD_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={CREATIVE_SET}&dl_adset_id={CREATIVE_SET_ID}&dl_ad_id={AD_ID}&dl_ad_type={AD_SIZE}&dl_ip={IP}&dl_lang={LOCALE}&dl_ua={USER_AGENT}&dl_click_lookback=7d&redirect=true',
    impression: 'https://impression.deeplink.dev/impressions/<appid>?dl_uid={DID}&advertising_id={IDFA}&idfa={IDFA}&clickid={EVENT_ID}&pid=applovin&dl_siteid={APP_ID}&dl_channel={AD_TYPE}&c={AD_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={CREATIVE_SET}&dl_adset_id={CREATIVE_SET_ID}&dl_ad_id={AD_ID}&dl_ad_type={AD_SIZE}&dl_ip={IP}&dl_lang={LOCALE}&dl_ua={USER_AGENT}&dl_impressions_lookback=24h&redirect=false'
  },
  GG: {
    click: 'https://click.deeplink.dev/click/<appid>?pid=google&link={lpurl}&dl_adset=__your_adset__&dl_adset_id={adgroupid}&dl_siteid=__your_siteid__&dl_c_id={campaignid}&c=__your_campaign_name__&redirect=true',
  }
};
export default function Index() {
  let [params] = useUrlState({utmSource: 'GG', accessAppid: undefined});
  let utmSource = params?.utmSource ?? 'GG';
  const accessAppid = params?.accessAppid;
  const [appUtmCode, setAppUtmCode] = useState();
  const [enable, setEnable] = useState(false);
  const [initMmp, setInitMmp] = useState();
  const [postbackMmp, setPostbackMmp] = useState();
  const [devToken, setDevToken] = useState();
  const [saveValues, setSaveValues] = useState({});
  const [saveStatus, setSaveStatus] = useState(true);


  let {data = {}} = useRequest(async () => (await getUtmConfigUtmList(utmSource, accessAppid)), {
    onSuccess: (values) => {
      setAppUtmCode(values?.utmCode ?? "gg_app");
      setEnable(values?.enable ?? false);
      setDevToken(values?.accessToken);

      if (values) {
        values.impressionLink = link[utmSource]?.impression;
        values.clickLink = link[utmSource]?.click;
        if (!values?.config) {
          values.config = {};
        }
        if (values?.config) {
          if (null == values.config.initMmp) {
            values.config.initMmp = true;
          } else if (!values.config.initMmp) {
            values.config.initMmp = !values?.accessToken;
          }
          setInitMmp(values.config.initMmp);
          if (null == values?.config.postbackMmp) {
            values.config.postbackMmp = true;
          }
          setPostbackMmp(values?.config?.postbackMmp ?? true);
        }
      }
      form.setFieldsValue(values ?? {});
    },
    onError: (err) => {
      message.error(err.message);
    },
    refreshDeps: [params.utmSource, params.accessAppid],
  });
  let $save = useRequest(
    async (values) => {
      if (null != values.enable) {
        setEnable(values?.enable ?? false);
      }
      if (null != values.accessToken) {
        setDevToken(values?.accessToken);
      }
      if (saveStatus) {
        setSaveStatus(false);
        await saveUtmConfigUtmList({id: data?.id, utmSource, accessAppid, ...values});
      }

    },
    {
      manual: true,
      onSuccess: (data, params) => {
        // message.success('')
        setSaveStatus(true);
      },
      onError: (err) => {
        message.error(err.message);
        setSaveStatus(true);
      },
    },
  );
  let [form] = Form.useForm();
  let title = object[utmSource];


  const initMmpOptions = {
    'GG': [
      {
        label: 'DLink',
        value: false,
      },
      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ],
    'FB': [
      {
        label: 'DLink',
        value: false,
      },
      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ],
    'TT': [
      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ],
    'SNAP': [

      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ],
    'MOLOCO': [

      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ],
    'APPLOVIN': [
      {
        label: 'MMP\'s SDK',
        value: true,
      }
    ]
  }

  let tokenColumns = {
    GG: [
      {
        title: 'Dev Token',
        question: <a target={'_blank'} style={{color: '#838586'}}
                     href={'https://support.google.com/adspolicy/contact/new_token_application?hl=en&sjid=3894174680744885806-NC'}><QuestionCircleOutlined/></a>,
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      }],
    FB: [

      {
        title: 'App Access Token',
        question: <a target={'_blank'} style={{color: '#838586'}}
                     href={'https://developers.facebook.com/docs/facebook-login/guides/access-tokens#apptokens'}><QuestionCircleOutlined/></a>,
        dataIndex: ['config', 'faceBookAdsConfig', 'fbAppAccessToken'],
        width: 'lg',
        // valueType: 'password',
      },
    ], TT: [

      {
        title: 'Access Token',
        question: <a target={'_blank'} style={{color: '#838586'}}
                     href={'https://business-api.tiktok.com/portal/docs?id=1738373164380162'}><QuestionCircleOutlined/></a>,
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    SNAP: [
      {
        title: 'API Token',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    MOLOCO: [
      {
        title: 'Api Key',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    APPLOVIN: [
      {
        title: 'SDK Key',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],

  }

  let columns = {
    GG: [
      {
        title: 'Android Link ID',
        question: <a target={'_blank'} style={{color: '#838586'}}
                     href={'https://support.google.com/google-ads/answer/7365001'}><QuestionCircleOutlined/></a>,
        dataIndex: ['config', 'googleAdsConfig', 'linkIdWithAndroid'],
        width: 'lg',
      },
      {
        title: 'iOS Link ID',
        dataIndex: ['config', 'googleAdsConfig', 'linkIdWithIos'],
        width: 'lg',
      },

    ],
    FB: [{
      title: 'Facebook App ID',
      dataIndex: ['config', 'faceBookAdsConfig', 'fbAppId'],
      width: 'lg',
    },
      {
        title: 'Install Referrer Decryption Key',
        dataIndex: ['config', 'faceBookAdsConfig', 'fbInstallReferrerKey'],
        width: 'lg',
        // valueType: 'password',
      },
      {
        title: 'App DataSet ID',
        dataIndex: 'pixelCode',
        width: 'lg',
      },
      {
        title: 'App DataSet Access Token',
        dataIndex: 'accessToken',
        width: 'lg',
      },

    ],
    TT: [
      {
        title: 'TikTok App ID',
        width: 'lg',
        valueType: 'TTUtmAccount',
      }
    ],
    SNAP: [
      {
        title: 'Snap App ID',
        dataIndex: 'pixelCode',
        width: 'lg',
      },

    ],
    MOLOCO: [],
    APPLOVIN: [],
  };
  let tokenColumn = tokenColumns[utmSource];
  let column = columns[utmSource];
  let initMmpOption = initMmpOptions[utmSource];
  const CopyToClipboardText = ({name, text, placeholder}) => {
    const [delay, setDelay] = useState(undefined);
    const clear = useTimeout(() => setDelay(undefined), delay);

    return (
      <div className={classNames(GlobalConfigStyles.SecretKey, 'pro-field-lg')}>
        <ProFormText noStyle readonly={true} width="lg" name={name}/>
        <CopyToClipboard
          className={GlobalConfigStyles.Copy}
          text={text}
          onCopy={() => setDelay(1000)}
        >
          {delay ? <CheckOutlined/> : <CopyOutlined/>}
        </CopyToClipboard>
      </div>
    );
  };
  if ('' === devToken) {
    form.setFieldsValue({
      config: {
        ...form.getFieldValue('config'),
        initMmp: true
      }
    });
    form.setFieldsValue({
      config: {
        ...form.getFieldValue('config'),
        postbackMmp: true
      }
    });
    setTimeout(() => {
      setInitMmp(true);
      setPostbackMmp(true);
    })
  }
  return (
    <PageContainer
      className={styles.Page}
      header={{
        title: '',
        breadcrumb: {
          items: [
            {
              path: accessAppid ? `/partnerMarketplace?accessAppid=${accessAppid}` : '/partnerMarketplace',
              title: 'Partner Marketplace',
            },
            {
              title: `${title}`,
            },
          ],
        },
      }}
      // fixedHeader
      // tabList={[
      //   {
      //     tab: 'Google Ads integration',
      //     key: '1',
      //   },
      //   {
      //     tab: 'Web to App',
      //     key: '2',
      //   },
      // ]}
    >
      <ProForm
        form={form}
        submitter={{
          resetButtonProps: {
            style: {
              display: 'none',
            },
          },
          submitButtonProps: {
            style: {
              display: 'none',
            },
          },
        }}
        onValuesChange={(values, allValues) => {
          if (values?.config) {
            if (!devToken && !values.config.initMmp) {
              return;
            }
          }
          values = Object.assign({}, saveValues, values)
          setSaveValues(values);
          setTimeout(() => {
            $save.run(values);
          }, 500)


        }}
      >
        <FormGroup title={`1. ${title} Integration`}>
          <FormTitle extra={'Set up your integration details for this partners'}/>
          <FormLabelR label="Activate Partners">
            <ProFormSwitch noStyle name="enable" width="md" fieldProps={{size: 'large'}}/>
          </FormLabelR>
          <div style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
            <div className={styles.title3}>UtmSource:</div>
            <div className={styles.title3}>{utmSource}</div>
          </div>
        </FormGroup>
        {enable ? (<div> {tokenColumn ? (
          <div>
            <Divider style={{margin: '10px 0'}}/>
            <FormGroup title={`2. General Settings`}>

              {tokenColumn.map((column, i) => (
                <FormLabelT label={<div
                  style={{fontSize: '1.2rem', color: 'rgba(0,0,0,0.88)'}}>{column.title} {column.question}</div>}
                            style={{marginTop: 20, gap: 10}}>
                  {column.valueType === 'password' ? (
                    <ProFormText.Password
                      name={column.dataIndex}
                      noStyle
                      width={column.width}
                      fieldProps={{size: 'large'}}
                    />
                  ) : (

                    column.valueType === 'Segmented' ? (
                      <ProFormSegmented
                        name={column.dataIndex}
                        noStyle
                        valueEnum={column.valueEnum}
                      />

                    ) : (<ProFormText
                      name={column.dataIndex}
                      noStyle
                      width={column.width}
                      {...column?.props}
                      fieldProps={{size: 'large'}}
                    />)


                  )}
                </FormLabelT>

              ))}


            </FormGroup>

          </div>
        ) : (
          <></>
        )}

          {'GG' == utmSource && link[utmSource] ? (
            <div style={{margin: '10px 0'}}>
              <FormGroup title={`Tracking Options`} style={{fontSize: '1.2rem'}}>
                <FormTitle extra={'Tracking options are used for setting up tracking.'}/>
                {link[utmSource]?.impression ?
                  <FormLabelT label={<div style={{fontSize: '1rem'}}>Impression</div>} style={{marginTop: 20, gap: 10}}>
                    <CopyToClipboardText text={link[utmSource]?.impression} name="impressionLink"/>
                  </FormLabelT>
                  : <></>
                }
                <FormLabelT label={<div style={{fontSize: '1rem'}}>Click</div>} style={{marginTop: 20, gap: 10}}>
                  <CopyToClipboardText text={link[utmSource]?.click} name="clickLink"/>
                </FormLabelT>
              </FormGroup>
            </div>) : (<></>)
          }

          <Divider style={{margin: '10px 0'}}/>
          <FormGroup title={`3. Attribution`}>

          </FormGroup>

          <FormGroup title={`APP`} style={{fontSize: '1.2rem'}}>
            {appUtmCode ? (
              <FormLabelT label={<div style={{fontSize: '1rem'}}>Utm Code</div>} style={{marginTop: 20, gap: 10}}>
                <CopyToClipboardText text={appUtmCode} name="utmCode"/>
              </FormLabelT>) : (<span/>
            )}
            <br/>
            {utmSource != 'FB' ?
              <FormLabelR label="Choose your attribution method" style={{marginTop: 20}}>
                <ProFormRadio.Group
                  fieldProps={{
                    size: 'large',
                  }}
                  name={["config", "initMmp"]}
                  initialValue={true}
                  onChange={(e) => {
                    if (!e.target.value && !devToken) {
                      MSG.error('Please set Dev Token first');
                      form.setFieldsValue({
                        config: {
                          ...form.getFieldValue('config'),
                          initMmp: true
                        }
                      });
                      return false;
                    }
                    setInitMmp(e.target.value);
                    return true;
                  }}
                  options={initMmpOption}
                />
              </FormLabelR> : <></>}
            {initMmp && utmSource != 'FB' ? (<FormLabelR label="Postback" style={{marginTop: 20}}>
              <ProFormRadio.Group
                fieldProps={{
                  size: 'large',
                }}
                name={["config", "postbackMmp"]}
                initialValue={true}
                onChange={(e) => {
                  if (!e.target.value && !devToken) {
                    MSG.error('Please set Dev Token first');
                    form.setFieldsValue({
                      config: {
                        ...form.getFieldValue('config'),
                        postbackMmp: true
                      }
                    });
                    return false;
                  }
                  setPostbackMmp(e.target.value);
                  return true;
                }}
                options={[
                  {
                    label: 'S2S',
                    value: false,
                  },
                  {
                    label: 'MMP\'s SDK',
                    value: true,
                  },
                ]}
              />
            </FormLabelR>) : <></>
            }

            {initMmp && !postbackMmp || utmSource === 'FB' ?
              (column.map((column, i) => (
                <FormLabelT label={<div style={{fontSize: '1rem'}}>{column.title} {column.question}</div>}
                            style={{marginBottom: 1, marginTop: i !== 0 ? 20 : 0, gap: 10}}>
                  {column.valueType === 'TTUtmAccount' ? (
                    <TTUtmAccount/>
                  ) : (

                    column.valueType === 'Segmented' ? (
                      <ProFormSegmented
                        name={column.dataIndex}
                        noStyle
                        valueEnum={column.valueEnum}
                      />

                    ) : (<ProFormText
                      name={column.dataIndex}
                      noStyle
                      width={column.width}
                      {...column?.props}
                      fieldProps={{size: 'large'}}
                    />)
                  )}
                </FormLabelT>
              ))) : (<></>)}


          </FormGroup></div>) : (<div/>)}
        {
          (!enable || utmSource === 'MOLOCO') ? <></> :

            <FormGroup title={`Web to App`} style={{fontSize: '1.2rem', margin: '20px 0'}}>
              {'APPLOVIN' == utmSource && link[utmSource] ? (
                <div style={{margin: '10px 0'}}>
                  <FormGroup title={`Tracking Options`} style={{fontSize: '1rem'}}>
                    <FormTitle extra={'Tracking options are used for setting up tracking.'}/>
                    {link[utmSource]?.impression ?
                      <FormLabelT label={<div style={{fontSize: '1rem'}}>Impression</div>}
                                  style={{marginTop: 20, gap: 10}}>
                        <CopyToClipboardText text={link[utmSource]?.impression} name="impressionLink"/>
                      </FormLabelT>
                      : <></>
                    }
                    <FormLabelT label={<div style={{fontSize: '1rem'}}>Click</div>} style={{marginTop: 20, gap: 10}}>
                      <CopyToClipboardText text={link[utmSource]?.click} name="clickLink"/>
                    </FormLabelT>
                  </FormGroup>
                </div>) : (<></>)
              }
            </FormGroup>
        }
      </ProForm>
      <br/>
      {
        (!enable || utmSource === 'MOLOCO' || utmSource === 'APPLOVIN') ? <></> :
          <AdsChannel utmSource={utmSource} validate={!devToken} validateMsg={"Please set Dev Token first"}/>
      }

    </PageContainer>
  );
}
const SaveTTUtmAccountModal = ({currentRow, open, formRef, onOpenChange}) => {
  const [form] = Form.useForm();
  useEffect(() => {
    let values = {...currentRow};
    form.setFieldsValue(values);
  }, [currentRow]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Add TikTok App ID"
        width="400px"
        form={form}
        open={open}
        formRef={formRef}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await ttUtmAccountSave(value);
          if (success) {
            onOpenChange(false);
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        <ProFormText label="Adverstier Account ID" name="accountId" placeholder="Please enter the Adverstier Account ID"
                     rules={[
                       {
                         required: true,
                         message: 'Please enter the Adverstier Account ID!',
                       }]}/>
        <ProFormText label="TikTok App ID" name="appId" placeholder="Please enter the App ID"
                     rules={[
                       {
                         required: true,
                         message: 'Please enter the App ID!',
                       }]}/>
      </ModalForm>
    </>
  );
};
const TTUtmAccount = () => {
  const [utmAccountForm] = Form.useForm();
  let [modalOpen, setModalOpen] = useState(false);
  const actionRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  let [paginationData, setPaginationData] = useState({
    pageSize: 5,
    current: 1
  });
  const queryListData = async (values) => {
    let data = await ttUtmAccountPaging({...values});
    return {data: data?.records, ...data};
  };

  const columns = [
    {
      title: 'Adverstier Account ID',
      dataIndex: 'accountId',
    }, {
      title: 'TikTok App ID',
      dataIndex: 'appId',
    },
    {
      title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating"/>,
      dataIndex: 'option',
      valueType: 'option',
      width: 80,
      render: (_, record) => [
        <a
          key={`config`}
          onClick={() => {
            setCurrentRow(record);
            setModalOpen(true);
            let values = {...record};
            utmAccountForm?.current?.setFieldsValue(values);
          }}
        >
          {<EditOutlined/>}
        </a>,
        <a
          onClick={() => {
            Modal.confirm({
              title: 'Are you sure to delete this Config?',
              content: '',
              okText: 'Yes',
              onOk: async () => {
                await ttUtmAccountDel(record.id);
                actionRef.current.reload();
              },
              cancelText: 'No',
            })
          }}
          key="link"
        >
          <DeleteOutlined/>
        </a>,
      ]
    }
  ];
  return (
    <div style={{width: '500px'}}>
      <ProTable
        request={queryListData}
        rowKey="id"
        defaultSize="small"
        columns={columns}
        search={false}
        actionRef={actionRef}
        options={false}
        pagination={{
          pageSize: paginationData?.pageSize,
          current: paginationData?.current,
          onChange: (page, pageSize) => {
            setPaginationData({current: page, pageSize: pageSize})
          },
        }}
        dateFormatter="string"
        // headerTitle="TikTok App ID"
        toolBarRender={() => [
          <Button type="primary" key="primary" onClick={() => {
            setModalOpen(true);
            // eventRuleForm.setFieldsValue({ruleType: 0, symbol: "=", attributionWindow: 7,windowUnit:'days'});
          }}>
            +&nbsp;New
          </Button>,
        ]}
      />
      <SaveTTUtmAccountModal
        currentRow={currentRow}
        form={utmAccountForm}
        open={modalOpen}
        actionRef={actionRef}
        onOpenChange={(v) => {
          setModalOpen(v);
          if (!v) {
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
        }}
      />


    </div>


  );
};

let object = {
  FB: 'Meta Ads',
  TT: 'Tiktok Ads',
  GG: 'Google Ads',
  MOLOCO: 'Moloco Ads',
  SNAP: 'SnapChat Ads',
  APPLOVIN: 'Applovin Ads',
};
