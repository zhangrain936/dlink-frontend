import {useRequest, useTimeout} from 'ahooks';
import styles from './index.less';
import {
  affiliateNetworksList,
  delAffiliateNetworks,
  saveAffiliateNetworks,
  getUtmConfigUtmList,
  saveUtmConfigUtmList,
  appList
} from '@/services/ant-design-pro/api';
import React, {useEffect, useRef, useState} from 'react';
import useUrlState from '@ahooksjs/use-url-state';
import {Button, Divider, Drawer, Form, message, Modal} from 'antd';
import classNames from 'classnames';
import GlobalConfigStyles from "../../Settings/GlobalConfig.less";
import {CopyToClipboard} from "react-copy-to-clipboard";
import {CheckOutlined, CopyOutlined, PlusOutlined} from "@ant-design/icons";
import {FormattedMessage, useIntl} from "@umijs/max";
import EditOutlined from "@ant-design/icons/es/icons/EditOutlined";
import DeleteOutlined from "@ant-design/icons/es/icons/DeleteOutlined";
import { FormGroup, FormLabelR, FormLabelT, FormTitle } from '@/components/Title';
import {
  ProFormSwitch,
  PageContainer,
  ActionType,
  ModalForm,
  ProForm,
  ProColumns,
  ProDescriptions,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProTable,

} from '@ant-design/pro-components';
import UnorderedListOutlined from "@ant-design/icons/es/icons/UnorderedListOutlined";
const msgBox = message;
let link={
  AFFNET:{
    click:'https://click.deeplink.dev/click/<appid>?pid=__your_pid__&key=__your_key__&c={CAMPAIGN_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={AID_NAME}&dl_adset_id={AID}&dl_ad={CID_NAME}&dl_ad_id={CID}&dl_ad_type={CTYPE}&clickid={Clickid}&advertising_id={GAID}&idfa={IDFA}',
    impression:'https://impression.deeplink.dev/impressions/<appid>?pid=__your_pid__&key=__your_key__&c={CAMPAIGN_NAME}&dl_c_id={CAMPAIGN_ID}&dl_adset={AID_NAME}&dl_adset_id={AID}&dl_ad={CID_NAME}&dl_ad_id={CID}&dl_ad_type={CTYPE}&clickid={Clickid}&advertising_id={GAID}&idfa={IDFA}'
  }
};
export default function AffNet() {
  let [params] = useUrlState({ utmSource: 'AFFNET', accessAppid: undefined });
  let utmSource = params?.utmSource ?? 'AFFNET';
  const accessAppid = params?.accessAppid;
  const [appUtmCode, setAppUtmCode] = useState();
  const [defaultIosAppid, setDefaultIosAppid] = useState();
  const [defaultAndroidNamespace, setDefaultAndroidNamespace] = useState();
  let { data = {} } = useRequest(async () => (await getUtmConfigUtmList(utmSource, accessAppid)), {
    onSuccess: (values) => {
      setAppUtmCode(values?.utmCode);
      if ( values){
        values.impressionLink=link[utmSource]?.impression;
        values.clickLink=link[utmSource]?.click;
      }
      if (values?.androidNamespace){
        setDefaultAndroidNamespace(values?.androidNamespace);
      }
      if (values?.iosAppid){
        setDefaultIosAppid(values?.iosAppid);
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
      await saveUtmConfigUtmList({ id: data?.id, utmSource, accessAppid, ...values });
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
              path: accessAppid ? `/partnerMarketplace?accessAppid=${accessAppid}` : '/partnerMarketplace',
              title: 'Partner Marketplace',
            },
            {
              title: `${title}`,
            },
          ],
        },
      }}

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
          <FormTitle extra={'Set up your integration details for the partners'} />
          <FormLabelR label="Activate Partners">
            <ProFormSwitch noStyle name="enable" width="md" fieldProps={{ size: 'large' }} />
          </FormLabelR>
        </FormGroup>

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
              <FormTitle extra={'<appid> : Android package name or App ID assigned by the App Store, or Template ID'} />
            </FormGroup>
          </div> ):(<></>)
        }
      </ProForm>

      <Divider />
     <FormGroup title={`Affiliate Networks`} style={{ margin: '20px 0' }}>
          <AffNetTable utmSource={utmSource} defaultAndroidNamespace={defaultAndroidNamespace} defaultIosAppid={defaultIosAppid}/>
        </FormGroup>

    </PageContainer>
  );
}
const handleSave = async (fields) => {
  const hide = msgBox.loading('adding...');
  try {
    let result = await saveAffiliateNetworks({...fields});
    hide();
    msgBox.success('Saved successfully');
    return true;
  } catch ({message, response}) {
    hide();
    return false;
  }
};
const SaveModal = ({ currentRow, open, formRef, onOpenChange }) => {
  const [form] = Form.useForm();
  useEffect(() => {
    let values = {...currentRow};
    form.setFieldsValue(values);
  }, [currentRow]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Affiliate Network"
        width="400px"
        form={form}
        open={open}
        formRef={formRef}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await handleSave(value);
          if (success) {
            onOpenChange(false);
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        <ProFormText label="Pid"  name="pid" placeholder="Please enter the Pid"
                     rules={[
                       {
                         required: true,
                         message: 'Please enter the Pid!',
                       }]}/>
        <ProFormText label="Api Key"  hidden={true}  name="apiKey"/>
        <ProFormText label="Label"  name="remark"  placeholder="Please enter the Pid"/>
          <FormTitle
            label="Redirection"
            extra={
              "When app isn't installed"
            }
          />
        <FormTitle
          label="Android"
          extra={
            "Please Select the Android Appid"
          }
        />
        <ProFormSelect
          width="md"
          placeholder="Please Select"
          name="androidNamespace"
          debounceTime={10}
          params={{platform: "android"}}
          request={async ({keyWords, platform}) => {
            let {data} = await appList({text: keyWords, platform});
            let list = [];
            data?.records?.forEach(({appNamespace}) => {
              list.push({label: appNamespace, value: appNamespace});
            });
            return list;
          }}
        />
        <FormTitle
          label="iOS"
          extra={
            "Please Select the iOS Appid"
          }
        />
        <ProFormSelect
          width="md"
          placeholder="Please Select"
          name="iosAppid"
          debounceTime={10}
          params={{platform: "ios"}}
          request={async ({keyWords, platform}) => {
            let {data} = await appList({text: keyWords, platform});
            let list = [];
            data?.records?.forEach(({appNamespace}) => {
              list.push({label: appNamespace, value: appNamespace});
            });
            return list;
          }}
        />
        {/*<ProFormText label="Android"  name="androidNamespace"  placeholder="Please enter the Redirect to Web URL"/>*/}
        {/*<ProFormText label="iOS"  name="iosAppid"  placeholder="Please enter the Redirect to Web URL"/>*/}
      </ModalForm>
    </>
  );
};
const AtDrawer = ({record, text}) => {
  const [open, setOpen] = useState(false);
  let [params] = useUrlState({ utmSource: 'AFFNET' });
  let utmSource = params?.utmSource ?? 'AFFNET';
  let columns = [
    {title: 'Pid', dataIndex: 'pid', copyable: true, ellipsis: true},
    {title: 'Api Key', dataIndex: 'apiKey', copyable: true, ellipsis: true},
    {title: 'Label', dataIndex: 'remark'}
  ];

  return (
    <>
      <a key={`AtDrawer`} onClick={() => setOpen(true)}>
        {text || <UnorderedListOutlined/>}
      </a>
      <Drawer width={'35vw'} open={open} onClose={() => setOpen(false)} closable={false}>
        <div>
          <ProDescriptions column={2} title={'Detail'}>
            {columns.map((column, index) => (
              <ProDescriptions.Item
                label={column.title}
                tooltip={column.tooltip}
                valueType={column.valueType}
                copyable={column.copyable}
                ellipsis={column.ellipsis}
              >
                {record[column.dataIndex]}
              </ProDescriptions.Item>
            ))}
          </ProDescriptions>
          <Divider />
          <ProDescriptions column={1} title={'Tracking Detail'}>
            {
              link[utmSource]?.impression?(
                <ProDescriptions.Item
                  label={'Impression'}
                  tooltip={false}
                  copyable={true}
                  ellipsis={true}
                >
                  { record?.pid? link[utmSource]?.impression.replace('<appid>', record?.templateId).replace('__your_pid__', record?.pid).replace('__your_key__', record?.apiKey):link[utmSource]?.impression}
                </ProDescriptions.Item>
              ):(<></>)
            }
            {
              link[utmSource]?.click?(
                <ProDescriptions.Item
                  label={'Click'}
                  tooltip={false}
                  copyable={true}
                  ellipsis={true}
                >
                  { record?.pid? link[utmSource]?.click.replace('<appid>', record?.templateId).replace('__your_pid__', record?.pid).replace('__your_key__', record?.apiKey):link[utmSource]?.click}
                </ProDescriptions.Item>
              ):(<></>)
            }


          </ProDescriptions>
        </div>
      </Drawer>
    </>
  );
};
const AffNetTable=({utmSource, defaultAndroidNamespace, defaultIosAppid})=>{

    const [createModalOpen, handleModalOpen] = useState(false);
    const actionRef = useRef();
    const formRef = useRef();
    const copyFormRef = useRef();
    const [currentRow, setCurrentRow] = useState();
    const columns = [
      {
        title: 'Template ID',
        dataIndex: 'templateId',
        width: 120,
        render: (_, record) => [<AtDrawer record={record} text={record.templateId}/>],
      },
      {
        title: 'Pid',
        dataIndex: 'pid',
      },
      {
        title: 'Api Key',
        dataIndex: 'apiKey',
      },
      {
        title: 'Label',
        dataIndex: 'remark',
      },
      {
        title: 'Android',
        dataIndex: 'androidNamespace',
      },
      {
        title: 'iOS',
        dataIndex: 'iosAppid',
      },

      {
        title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating"/>,
        dataIndex: 'option',
        valueType: 'option',
        width: 130,
        render: (_, record) => [
          <a
            key={`config`}
            onClick={() => {
              record.iosAppid = record?.iosAppid||defaultIosAppid;
              record.androidNamespace = record?.androidNamespace||defaultAndroidNamespace;
              setCurrentRow(record);
              handleModalOpen(true);
              let values = {...record};
              formRef?.current?.setFieldsValue(values);
            }}
          >
            {<EditOutlined/>}
          </a>,


          <AtDrawer record={record} utmSource={utmSource} />,
          <Divider type={'vertical'}/>,
          <a
            onClick={() => {
              Modal.confirm({
                title: 'Are you sure to delete this Config?',
                content: '',
                okText: 'Yes',
                onOk:  async () => {
                  await delAffiliateNetworks(record.id);
                  actionRef.current.reload();
                },
                cancelText: 'No',
              })}}
            key="link"
          >
            <DeleteOutlined />
          </a>,
        ],
      },
    ];

    const queryListData = async (values) => {
      let {data} = await affiliateNetworksList({...values});
      return {data: data?.records, ...data};
    };
    return (
      <div>
        <ProTable
          headerTitle={' '}
          actionRef={actionRef}
          rowKey="id"
          search={{
            labelWidth: 120,
            searchText: 'Search',
          }}
          toolBarRender={() => [
            <Button
              type="primary"
              key="primary"
              onClick={() => {
                setCurrentRow({androidNamespace:defaultAndroidNamespace, iosAppid:defaultIosAppid});
                handleModalOpen(true);
              }}
            >
              <PlusOutlined/> <FormattedMessage id="pages.searchTable.new" defaultMessage="New"/>
            </Button>,
          ]}
          request={queryListData}
          columns={columns}
          /* rowSelection={{
             onChange: (_, selectedRows) => {
               setSelectedRows(selectedRows);
             },
           }}*/
        />

        <SaveModal
          currentRow={currentRow}
          formRef={formRef}
          open={createModalOpen}
          actionRef={actionRef}
          onOpenChange={(v) => {
            handleModalOpen(v);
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

  AFFNET: 'Affiliate Networks',
};
