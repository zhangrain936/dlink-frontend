import {useRequest, useTimeout} from 'ahooks';
import styles from './index.less';
import { getUtmConfigUtmList, saveUtmConfigUtmList } from '@/services/ant-design-pro/api';
import { PageContainer, ProForm, ProFormSwitch,ProFormRadio, ProFormText,ProFormSegmented,  ProTable,   ModalForm,} from '@ant-design/pro-components';
import React, {useEffect, useRef, useState} from 'react';
import { FormGroup, FormLabelR, FormLabelT, FormTitle } from '@/components/Title';
import useUrlState from '@ahooksjs/use-url-state';
import {Button, Divider, Form, message, Modal, Switch, Tooltip} from 'antd';
import AdsChannel from '@/pages/Settings/AdsChannel';
import classNames from 'classnames';
import GlobalConfigStyles from "../../Settings/GlobalConfig.less";
import {CopyToClipboard} from "react-copy-to-clipboard";
import {CheckOutlined, CopyOutlined, PlusOutlined} from "@ant-design/icons";
import {FormattedMessage} from "@umijs/max";
import EditOutlined from "@ant-design/icons/es/icons/EditOutlined";
import DeleteOutlined from "@ant-design/icons/es/icons/DeleteOutlined";
import {ttUtmAccountDel, ttUtmAccountPaging,ttUtmAccountSave} from "../../../services/ant-design-pro/api";
import QuestionCircleOutlined from "@ant-design/icons/es/icons/QuestionCircleOutlined";

export default function Index() {
  let [params] = useUrlState({ utmSource: 'GG' });
  let utmSource = params?.utmSource ?? 'GG';
  const [appUtmCode, setAppUtmCode] = useState();
  let { data = {} } = useRequest(async () => (await getUtmConfigUtmList(utmSource)), {
    onSuccess: (values) => {
      setAppUtmCode(values?.utmCode);
      if ( values){
        values.impressionLink=link[utmSource]?.impression;
        values.clickLink=link[utmSource]?.click;
        if (values?.config && !values?.config?.logAfEvent){
          values.config.logAfEvent=false
        }
      }
      form.setFieldsValue(values ?? {});
    },
    onError: (err) => {
      message.error(err.message);
    },
    refreshDeps: [params.utmSource],
  });
  let $save = useRequest(
    async (values) => {
      await saveUtmConfigUtmList({ id: data?.id, utmSource, ...values });
    },
    {
      manual: true,
      onSuccess: (data) => {
        // message.success('')
      },
      onError: (err) => {
        message.error(err.message);
      },
    },
  );
  let [form] = Form.useForm();
  let title = object[utmSource];

  let link={
    APPLOVIN:{
      click:'https://click.deeplink.dev/click/<appid>?dl_uid={DID}&advertising_id={IDFA}&idfa={IDFA}&clickid={EVENT_ID}&pid=applovin&dl_siteid={APP_ID}&dl_channel={AD_TYPE}&c={AD_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={CREATIVE_SET}&dl_adset_id={CREATIVE_SET_ID}&dl_ad_id={AD_ID}&dl_ad_type={AD_SIZE}&dl_ip={IP}&dl_lang={LOCALE}&dl_ua={USER_AGENT}&dl_click_lookback=7d&redirect=true',
      impression:'https://impression.deeplink.dev/impressions/<appid>?dl_uid={DID}&advertising_id={IDFA}&idfa={IDFA}&clickid={EVENT_ID}&pid=applovin&dl_siteid={APP_ID}&dl_channel={AD_TYPE}&c={AD_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={CREATIVE_SET}&dl_adset_id={CREATIVE_SET_ID}&dl_ad_id={AD_ID}&dl_ad_type={AD_SIZE}&dl_ip={IP}&dl_lang={LOCALE}&dl_ua={USER_AGENT}&dl_impressions_lookback=24h&redirect=false'
    },
    GG:{
      click:'https://click.deeplink.dev/click/<appid>?pid=google&link={lpurl}&dl_adset=__your_adset__&dl_adset_id={adgroupid}&dl_siteid=__your_siteid__&dl_c_id={campaignid}&c=__your_campaign_name__&redirect=true',
    }
  };



  let columns = {
    GG: [
      {
        title: 'Android Link ID',
        question : <a target={'_blank'} style={{color:'#838586'}} href={'https://support.google.com/google-ads/answer/7365001'}><QuestionCircleOutlined /></a>,
        dataIndex: ['config', 'googleAdsConfig', 'linkIdWithAndroid'],
        width: 'lg',
      },
      {
        title: 'iOS Link ID',
        dataIndex: ['config', 'googleAdsConfig', 'linkIdWithIos'],
        width: 'lg',
      },
      {
        title: 'Dev Token',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    FB: [
      {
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
        title: 'Access Token',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    TT: [

      {
        title: 'Access Token',
        dataIndex: 'accessToken',
        width: 'lg',
        // valueType: 'password',
      },
    ],
    SNAP: [
      {
        title: 'Snap App ID',
        dataIndex: 'pixelCode',
        width: 'lg',
      },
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
  };
  let column = columns[utmSource];
  const CopyToClipboardText = ({name, text, placeholder}) => {
    const [delay, setDelay] = useState(undefined);
    const clear = useTimeout(() => setDelay(undefined), delay);

    return (
      <div className={classNames(GlobalConfigStyles.SecretKey, 'pro-field-lg')}>
        <ProFormText noStyle readonly={true} width="lg" name={name} />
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
  return (
    <PageContainer
      className={styles.Page}
      header={{
        title: '',
        breadcrumb: {
          items: [
            {
              path: '/partnerMarketplace',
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
          $save.run(values);
        }}
      >
        <FormGroup title={`${title} Integration`}>
          <FormTitle extra={'Set up your integration details for this partners'} />
          <FormLabelR label="Activate Partners">
            <ProFormSwitch noStyle name="enable" width="md" fieldProps={{ size: 'large' }} />
          </FormLabelR>
          {utmSource !== "FB" ? ( <FormLabelR label="Postback for App Campaign">
            <ProFormRadio.Group
              fieldProps={{
                size: 'large',
              }}
              name={["config","logAfEvent"]}
              initialValue={false}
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

          </FormLabelR>):(<></>)}

        </FormGroup>

        {column ? (
          <div>
            <Divider style={{ margin: '10px 0' }} />
          <FormGroup title={`General Settings`}>


            { appUtmCode ? (
                <FormLabelT label={'Utm Code'} style={{ marginTop: 20, gap: 10 }}>
              <CopyToClipboardText text={appUtmCode} name="utmCode" />
                </FormLabelT>):(<span/>
         )}



            {column.map((column, i) => (
              <FormLabelT label={<div>{column.title} {column.question}</div>} style={{ marginTop: 20, gap: 10 }}>
                {column.valueType === 'password' ? (
                  <ProFormText.Password
                    name={column.dataIndex}
                    noStyle
                    width={column.width}
                    fieldProps={{ size: 'large' }}
                  />
                ) : (

                  column.valueType === 'Segmented' ? (
                    <ProFormSegmented
                    name={column.dataIndex}
                  noStyle
                  valueEnum={column.valueEnum}
                  />

                  ):( <ProFormText
                    name={column.dataIndex}
                    noStyle
                    width={column.width}
                    {...column?.props}
                    fieldProps={{ size: 'large' }}
                  />)


                )}
              </FormLabelT>

            ))}

            {utmSource==='TT'?(  <FormLabelT label={'TikTok  App ID'} style={{ marginTop: 20, gap: 10 }}> <TTUtmAccount/></FormLabelT>):(<></>)
            }

          </FormGroup>

          </div>
        ) : (
          <></>
        )}

        {link[utmSource]?(
          <div>
          <Divider style={{ margin: '10px 0' }} />
            <FormGroup title={`Tracking Options`}>
              <FormTitle extra={'Tracking options are used for setting up tracking.'} />
              {link[utmSource]?.impression?
              <FormLabelT label={'Impression'} style={{ marginTop: 20, gap: 10 }}>
                <CopyToClipboardText text={link[utmSource]?.impression} name="impressionLink" />
              </FormLabelT>
              :<></>
              }
              <FormLabelT label={'Click'} style={{ marginTop: 20, gap: 10 }}>
                <CopyToClipboardText text={link[utmSource]?.click} name="clickLink" />
              </FormLabelT>
            </FormGroup>
          </div> ):(<></>)
        }
      </ProForm>

      <Divider />
      {
        (utmSource==='APPLOVIN' ||  utmSource==='MOLOCO') ? <></>:  <FormGroup title={`Web to App`} style={{ margin: '20px 0' }}>
          <AdsChannel utmSource={utmSource} />
        </FormGroup>
      }

    </PageContainer>
  );
}
const SaveTTUtmAccountModal = ({ currentRow, open, formRef, onOpenChange }) => {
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
        <ProFormText label="Adverstier Account ID"  name="accountId" placeholder="Please enter the Adverstier Account ID"
                     rules={[
                       {
                         required: true,
                         message: 'Please enter the Adverstier Account ID!',
                       }]}/>
        <ProFormText label="TikTok App ID"  name="appId" placeholder="Please enter the App ID"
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
    },{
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
    <div style={{width:'500px'}}>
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
