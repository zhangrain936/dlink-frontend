import {
  productList,
  reAttribution,
  saveAdConfig, saveAttributeConfig,
  saveCopyToUtmReport,
  utmCodeList,
  utmList,
} from '@/services/ant-design-pro/api';
import {FunnelPlotOutlined, PlusOutlined} from '@ant-design/icons';
import {
  ActionType,
  BetaSchemaForm,
  ModalForm,
  ProColumns,
  ProDescriptions,
  ProFormDependency,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormGroup,
  ProTable, ProFormSwitch,
} from '@ant-design/pro-components';
import {FormattedMessage, useIntl} from '@umijs/max';
import {Button, Divider, Drawer, Form, message, Modal, Tag} from 'antd';
import React, {useEffect, useRef, useState} from 'react';
import EditOutlined from '@ant-design/icons/es/icons/EditOutlined';
import UnorderedListOutlined from '@ant-design/icons/es/icons/UnorderedListOutlined';
import {delUtmConfig} from "../../services/ant-design-pro/api";
import DeleteOutlined from "@ant-design/icons/es/icons/DeleteOutlined";
import LinkOutlined from "@ant-design/icons/es/icons/LinkOutlined";
import {FormLabelR} from "@/components/Title";

const msgBox = message;
/**
 * @en-US Add node
 * @zh-CN 添加节点
 * @param fields
 */
const handleSave = async (fields) => {
  const hide = msgBox.loading('adding...');
  try {
    if (fields?.utmSource === 'FB'|| fields?.utmSource === 'TT'){
      if (fields?.eventType){
        if (Array.isArray(fields.eventType)) {
          fields.eventType = fields.eventType.join(',');
        }
      }

    }
    let result = await saveAdConfig({...fields});
    hide();
    msgBox.success('Saved successfully');
    return true;
  } catch ({message, response}) {
    let msg = response?.data?.message || message;
    console.log(msg);
    msgBox.error(`Saved failed, ${msg}!`);
    hide();
    return false;
  }
};
/**
 * @en-US Add node
 * @zh-CN 添加节点
 * @param fields
 */
const conversionTimeAttributionSave = async (fields) => {
  const hide = msgBox.loading('adding...');
  try {
    let result = await saveAttributeConfig({...fields});
    hide();
    msgBox.success('Saved successfully');
    return true;
  } catch ({message, response}) {
    let msg = response?.data?.message || message;
    console.log(msg);
    msgBox.error(`Saved failed, ${msg}!`);
    hide();
    return false;
  }
};
const onProductSearch = async (value) => {
  let {data} = await productList({text: value});
  let list = [];
  data?.records.forEach(({title, encoding}) => {
    list.push({label: title || encoding, value: encoding});
  });
  return list;
};

const channelMap = {
  FB: 'facebook',
  TT: 'tiktok',
  GG: 'google',
  MOLOCO: 'moloco',
  SNAP: 'snapchat',
  APPLOVIN: 'applovin',
};

const pixelMap = {
  GG: 'Customer ID',
  FB: 'Dataset ID',
  TT: 'Pixel ID',
  SNAP: 'Pixel ID',
};
const tokenMap = {
  GG: 'Access Token',
  FB: 'Access Token',
  TT: 'Access Token',
  SNAP: 'API Token',
  APPLOVIN: 'SDK Key',
};
const handleGG = (currentRow) => {
  let config = {};
  if (currentRow?.reportConfig) {
    let reportConfig = JSON.parse(currentRow?.reportConfig);
    config.linkIdWithIos = reportConfig?.googleAdsConfig?.linkIdWithIos;
    config.linkIdWithAndroid = reportConfig?.googleAdsConfig?.linkIdWithAndroid;
    config.googleAdsConfig = reportConfig?.googleAdsConfig;
    // config.googleAdsConfig.conversionActions={};
    // config.googleAdsConfig.conversionActions.PageViewEvent = reportConfig?.googleAdsConfig?.conversionActions?.PageViewEvent;
    // config.googleAdsConfig.conversionActions.FindLocation = reportConfig?.googleAdsConfig?.conversionActions?.FindLocation;
    // config.googleAdsConfig.conversionActions.CompleteRegistrationEvent = reportConfig?.googleAdsConfig?.conversionActions?.CompleteRegistrationEvent;
    // config.googleAdsConfig.conversionActions.ViewContentEvent = reportConfig?.googleAdsConfig?.conversionActions?.ViewContentEvent;
    // config.googleAdsConfig.conversionActions.AddToCartEvent = reportConfig?.googleAdsConfig?.conversionActions?.AddToCartEvent;
    // config.googleAdsConfig.conversionActions.PurchaseEvent = reportConfig?.googleAdsConfig?.conversionActions?.PurchaseEvent;
  }
  return config;
};

const AdsChannel = ({utmSource, validate,validateMsg}) => {
  /**
   * @en-US Pop-up window of new window
   * @zh-CN 新建窗口的弹窗
   *  */
  const [createModalOpen, handleModalOpen] = useState(false);
  const [conversionTimeAttributionModal, setConversionTimeAttributionModal] = useState(false);
  const [copyModalOpen, setCopyModalOpen] = useState(false);

  const actionRef = useRef();
  const formRef = useRef();
  const conversionTimeAttributionFormRef = useRef();
  const copyFormRef = useRef();
  const [currentRow, setCurrentRow] = useState();

  /**
   * @en-US International configuration
   * @zh-CN 国际化配置
   * */
  const intl = useIntl();

  let pixelTitle = pixelMap[utmSource];
  let tokenTitle = tokenMap[utmSource];
  const columns = [
    {
      title: 'Utm Id',
      dataIndex: 'id',
      width: 200,
      render: (_, record) => [<AtDrawer record={record} text={record.id}/>],
    },
    {
      title: 'Utm Code',
      dataIndex: 'utmCode',
      width: 150,
    },
    {
      title: pixelTitle ?? 'Pixel ID',
      dataIndex: 'pixelCode',
      hideInTable: true,
      hideInForm: true,
      hideInSearch: 'Applovin' != utmSource,

    },
      {
        title: tokenTitle ??'Access Token',
        ellipsis: true,
        hideInSearch: true,
        dataIndex: 'accessToken',
      },
    {
      title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating"/>,
      dataIndex: 'option',
      valueType: 'option',
      width: 130,
      hideInSearch: true,
      render: (_, record) => {
        let options = [
          <a
            key={`config`}
            onClick={() => {
              setCurrentRow(record);
              handleModalOpen(true);
              let config = handleGG(record);
              if (record?.utmSource === 'FB'|| record?.utmSource === 'TT'){
                if (record?.eventType){
                  record.eventType = record.eventType.split(',');
                }

              }

              let values = {...record, config, utmSource, utmType};
              if (!values.utmType) {
                values.utmType = 'web';
              }
              formRef?.current?.setFieldsValue(values);
            }}
          >
            {<EditOutlined/>}
          </a>,

          <a
            key={`copy`}
            onClick={() => {
              setCurrentRow(record);
              setCopyModalOpen(true);
              let copyToUtmReport = [];
              if (currentRow?.reportConfig) {
                let reportConfig = JSON.parse(currentRow?.reportConfig);
                copyToUtmReport = reportConfig?.copyToUtmReport;
              }
              let values = { id: currentRow?.id, utmCodes: copyToUtmReport };

              copyFormRef?.current?.setFieldsValue(values);
            }}
          >
            {<LinkOutlined />}
          </a>,

          <AtDrawer record={record} />,
          <Divider type={'vertical'}/>,
          <a
            onClick={() => {
              Modal.confirm({
                title: 'Are you sure to delete this Config?',
                content: '',
                okText: 'Yes',
                onOk:  async () => {
                  await delUtmConfig(record.id);
                  actionRef.current.reload();
                },
                cancelText: 'No',
              })}}
            key="link"
          >
            <DeleteOutlined />
          </a>,
        ];
/*        if ('FB'=== utmSource || 'TT'=== utmSource){
        return [(<a
            key={`config`}
            onClick={() => {
              setCurrentRow(record);
              setConversionTimeAttributionModal(true);

              let values = {...record?.attribute, utmCode:record?.utmCode, utmId :record.id, utmSource, utmType};
              if (!values.utmType) {
                values.utmType = 'web';
              }
              conversionTimeAttributionFormRef?.current?.setFieldsValue(values);
            }}
          >
            {<FunnelPlotOutlined />}
          </a>),...options];
        }*/

      return  options;
      }
    },
  ];

  const queryListData = async (values) => {
    let {data} = await utmList({...values, utmSource, utmType: 'web'});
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
              if (validate) {
                msgBox.error(validateMsg);
                return false;
              }
              setCurrentRow({eventType:['PurchaseEvent','SubscribeEvent']});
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

      <CopyUtmModal
        currentRow={currentRow}
        open={copyModalOpen}
        formRef={copyFormRef}
        actionRef={actionRef}
        onOpenChange={(v) => setCopyModalOpen(v) && setCurrentRow({})}
      />
      <SaveModal
        pixelTitle={pixelTitle}
        utmSource={utmSource}
        utmType={'web'}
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
  {/*    <ConversionTimeAttributionModal
        utmSource={utmSource}
        utmType={'web'}
        currentRow={currentRow}
        formRef={conversionTimeAttributionFormRef}
        open={conversionTimeAttributionModal}
        actionRef={actionRef}
        onOpenChange={(v) => {
          setConversionTimeAttributionModal(v);
          if (!v) {
            if (actionRef.current) {
              actionRef.current.reload();
            }
          }
        }}
      />*/}
    </div>
  );
};

const CopyUtmModal = ({currentRow, open, formRef, onOpenChange}) => {
  const [form] = Form.useForm();
  useEffect(() => {
    let copyToUtmReport = [];
    if (currentRow?.reportConfig) {
      let reportConfig = JSON.parse(currentRow?.reportConfig);
      copyToUtmReport = reportConfig?.copyToUtmReport;
    }
    let values = {id: currentRow?.id, utmCodes: copyToUtmReport};

    form.setFieldsValue(values);
  }, [currentRow]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Replication Postback Configuration"
        width="400px"
        form={form}
        formRef={formRef}
        open={open}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await saveCopyToUtmReport(value);
          if (success) {
            onOpenChange(false);
            /*if (actionRef.current) {
                     actionRef.current.reload();
                   }*/
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>

        <ProFormSelect
          name="utmCodes"
          label="Utm Codes"
          fieldProps={{
            mode: 'multiple',
          }}
          params={{notId: currentRow?.id, accessAppid: currentRow?.accessAppid}}
          debounceTime={10}
          request={async ({notId, keyWords, accessAppid}) => {
            let {data} = await utmCodeList({text: keyWords, notId, accessAppid});
            let list = [];
            data?.forEach((value) => {
              list.push({label: value, value: value});
            });
            return list;
          }}
          placeholder="Please select a Utm Codes"
        />
      </ModalForm>
    </>
  );
};
const GG_COLUMNS = {
  app: [
    {
      title: 'Android Link Id',
      dataIndex: ['config', 'linkIdWithAndroid'],
      fieldProps: {placeholder: 'Android Link Id'},
    },
    {
      title: 'iOS Link Id',
      dataIndex: ['config', 'linkIdWithIos'],
      fieldProps: {placeholder: 'iOS Link Id'},
    },
  ],
  web: {
    accConfig:[
      {
        title: 'Client Id',
        dataIndex: ['config', 'googleAdsConfig', 'clientId'],
        fieldProps: {placeholder: 'clientId '}, copyable: true, ellipsis: true

      },
      {
        title: 'Client Secret',
        dataIndex: ['config', 'googleAdsConfig', 'clientSecret'],
        fieldProps: {placeholder: 'clientSecret '}, copyable: true, ellipsis: true
      },
      {
        title: 'Login Customer Id',
        dataIndex: ['config', 'googleAdsConfig', 'loginCustomerId'],
        fieldProps: {placeholder: 'loginCustomerId '}, copyable: true, ellipsis: true
      },

    ],
    ctIdConfig :[
      {
        title: 'page_view',
        dataIndex: ['config', 'googleAdsConfig', 'conversionActions', 'PageViewEvent'],
        fieldProps: {placeholder: 'page view '},
      },
      {
        title: 'find_location',
        dataIndex: ['config', 'googleAdsConfig', 'conversionActions', 'AddToCartEvent'],
        fieldProps: {placeholder: 'find location'},
      },
      {
        title: 'complete_registration',
        dataIndex: ['config', 'googleAdsConfig', 'conversionActions', 'CompleteRegistrationEvent'],
        fieldProps: {placeholder: 'complete registration'},
      },
      // {
      //   title: 'add_to_cart',
      //   dataIndex: ['config','googleAdsConfig','conversionActions', 'AddToCartEvent'],
      //   fieldProps: { placeholder: 'add_to_cart' },
      // },
      {
        title: 'purchase',
        dataIndex: ['config', 'googleAdsConfig', 'conversionActions', 'PurchaseEvent'],
        fieldProps: {placeholder: 'purchase'},
      },

    ]},
};
const SaveModal = ({ currentRow, utmSource, pixelTitle, utmType, open, formRef, onOpenChange }) => {
  const [conversionTimeAttribution,setConversionTimeAttribution] = useState(false);
  const [form] = Form.useForm();
  useEffect(() => {
    // console.log(currentRow);
    let config = handleGG(currentRow);
    let values = {...currentRow, config, utmSource, utmType};
    if (!values.utmType) {
      values.utmType = 'web';
    }
      setConversionTimeAttribution(currentRow?.conversionTimeAttribution || false);
    form.setFieldsValue(values);
  }, [currentRow]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Ads Config"
        width="400px"
        form={form}
        open={open}
        formRef={formRef}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await handleSave(value);
          if (success) {
            onOpenChange(false);
            /* if (actionRef.current) {
                      actionRef.current.reload();
                    }*/
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        {/*<ProFormSelect*/}
        {/*  name="accessAppid"*/}
        {/*  label="Product"*/}
        {/*  showSearch*/}
        {/*  debounceTime={300}*/}
        {/*  request={async ({ keyWords }) => {*/}
        {/*    return onProductSearch(keyWords);*/}
        {/*  }}*/}
        {/*  placeholder="Please select a Product"*/}
        {/*  rules={[{ required: true, message: 'Please select your Product!' }]}*/}
        {/*/>*/}
        <ProFormSelect
          name="utmSource"
          label="Ads Channel"
          hidden={true}
          // initialValues={currentRow?.utmSource}
          valueEnum={channelMap}
          placeholder="Please select a country"
          rules={[{required: true, message: 'Please select your country!'}]}
        />
        <ProFormSelect
          name="utmType"
          label="Ads Type"
          hidden={true}
          placeholder="Please select Ads Type"
          // initialValues={currentRow?.utmType}
          options={[
            {label: 'web', value: 'web'},
            {label: 'app', value: 'app'},
          ]}
        />
        <ProFormDependency name={['utmCode', 'id']}>
          {({id, utmCode}) => (
            <ProFormText
              label="Utm Code"
              disabled={id && utmCode ? true : false}
              placeholder="Please enter the Utm Code"
              rules={[
                {
                  required: true,
                  message: 'Please enter the Utm Code!',
                },
              ]}
              name="utmCode"
            />
          )}
        </ProFormDependency>

        <ProFormText
          label={pixelTitle}
          name="pixelCode"
          placeholder="Please enter the Pixel Code"
        />


        <ProFormTextArea
          fieldProps={{
            rows:2
          }}

          label={  utmSource === 'GG' ?"Refresh Token":"Access Token"}
          name="accessToken"
          initialValues={currentRow?.accessToken}
        />

        <ProFormDependency name={['utmType', 'utmSource']}>
          {({utmType, utmSource}) =>
            utmSource === 'GG' ? (<BetaSchemaForm columns={GG_COLUMNS["web"]?.accConfig} layoutType="Embed"/>) : <></>
          }
        </ProFormDependency>



        <ProFormDependency name={['utmType', 'utmSource']}>
          {({utmType, utmSource}) =>
            utmSource === 'GG' ? (<FormReportConfig record={currentRow} utmType={utmType}/>) : <></>
          }
        </ProFormDependency>

        {
          (utmSource === 'FB' ||   utmSource === 'TT')?(<div><FormLabelR label="Conversion-time attribution">
            <ProFormSwitch noStyle name="conversionTimeAttribution" width="md" fieldProps={
              {
                onChange(value) {
                  setConversionTimeAttribution(value);
                }
              }}/>
          </FormLabelR>
           {conversionTimeAttribution?
              <div>
                <ProFormText label="attributeId" hidden={true} name="attributeId"/>
                <ProFormSelect
                  name="eventType"
                  label="Conversion"
                  fieldProps={{
                    mode: 'multiple',
                  }}
                  mode="multiple"
                  placeholder="Please select Conversion"
                  options={[
                    {label: 'Purchase', value: 'PurchaseEvent'},
                    {label: 'Subscribe', value: 'SubscribeEvent'},
                  ]}
                />
                <ProFormSelect
                  name="clickAttributionWindow"
                  label="Attribution Windows"
                  placeholder="Please select Attribution Windows"
                  options={[
                    {label: '7-day Click', value: 7},
                    {label: '28-day Click', value: 28},
                  ]}
                />
              </div>
              :<></>}</div>):<></>
        }
      </ModalForm>
    </>
  );
};

const ConversionTimeAttributionModal = ({currentRow, utmSource, utmType, open, formRef, onOpenChange }) => {


  let attribute=currentRow?.attribute;
  const [form] = Form.useForm();
  useEffect(() => {
    // console.log(currentRow);

    let values = {...attribute,utmId: currentRow?.id,utmCode: currentRow?.utmCode, utmSource, utmType};
    if (!values.utmType) {
      values.utmType = 'web';
    }
    form.setFieldsValue(values);
  }, [attribute]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Conversion-time attribution Config"
        width="400px"
        form={form}
        open={open}
        formRef={formRef}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await conversionTimeAttributionSave(value);
          if (success) {
            onOpenChange(false);
            /* if (actionRef.current) {
                      actionRef.current.reload();
                    }*/
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        <ProFormText label="utmId" hidden={true} name="utmId"/>
        <ProFormText label="Utm Code"   disabled={true}  name="utmCode"/>

        <ProFormSelect
          name="eventType"
          label="Conversion"
          fieldProps={{
            mode: 'multiple',
          }}
          mode="multiple"
          placeholder="Please select Conversion"
          // initialValues={currentRow?.utmType}
          options={[
            {label: 'Purchase', value: 'Purchase'},
            {label: 'Subcribe', value: 'Subcribe'},
          ]}
        />
        <ProFormSelect
          name="clickAttributionWindow"
          label="Attribution Windows"
          placeholder="Please select Attribution Windows"
          // initialValues={currentRow?.utmType}
          options={[
            {label: '7-day Click', value: 'web'},
            {label: '28-day Click', value: 'app'},
          ]}
        />
      </ModalForm>
    </>
  );
};

const FormReportConfig = ({utmType, value, onChange}) => {
  const titles = {
    app: 'Link Id Config',
    web: 'ctId Config',
  };

  const title = titles[utmType];
  if (!title) {
    return <></>;
  }
  return (
    <>
      <ProFormGroup  collapsible defaultCollapsed title={title}>
      <BetaSchemaForm columns={GG_COLUMNS[utmType]?.ctIdConfig} layoutType="Embed"/>
      </ProFormGroup>
    </>
  );
};

const AtDrawer = ({record, text}) => {
  const [open, setOpen] = useState(false);
  let columns = [
    {title: 'Utm Id', dataIndex: 'id'},
    {title: 'Utm Code', dataIndex: 'utmCode', copyable: true, ellipsis: true},
    {title: 'Ads Channel', dataIndex: 'utmSource'},
    {title: pixelMap[record.utmSource], dataIndex: 'pixelCode', copyable: true, ellipsis: true},
    {title: 'Access Token', dataIndex: 'accessToken', copyable: true, ellipsis: true},

  ];

  /// TODO: 上报配置的字段
  let ggExtendColumns =  GG_COLUMNS['web'].accConfig;
  /// TODO: 上报配置的字段
  let reportColumns = [
    {
      title: '',
      children: [...GG_COLUMNS['web'].ctIdConfig],
    },
    {
      title: '',
      children: [ {title: 'Replication Postback Configuration', dataIndex: ['config', 'copyToUtmReport']}],
    },
  ];
  let reportConfig = {config: record?.reportConfig ? JSON.parse(record.reportConfig) : undefined};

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
            {record.utmSource==="GG"?
              (ggExtendColumns.map((column, index) => (
                    jsonKeysToValue(reportConfig, column.dataIndex) ? (
                      <ProDescriptions.Item
                        label={column.title}
                        tooltip={column.tooltip}
                        valueType={column.valueType}
                        copyable={column.copyable}
                        ellipsis={column.ellipsis}
                      >
                        {jsonKeysToValue(reportConfig, column.dataIndex)}
                      </ProDescriptions.Item>
                    ) : (
                      <></>
                    )
              ))):<></>

            }

          </ProDescriptions>
          {reportConfig && Object.keys(reportConfig).length > 0 ? (
            <>


              <Divider orientation="left" orientationMargin={0}>
                Extend Config
              </Divider>
              {reportColumns.map((groupColumn, index) => (
                <ProDescriptions column={2} title={groupColumn.title} style={{ marginTop: 10}}  >
                  {(groupColumn.children ?? []).map((column, index) =>
                    jsonKeysToValue(reportConfig, column.dataIndex) ? (
                      <ProDescriptions.Item
                        label={column.title}
                        tooltip={column.tooltip}
                        valueType={column.valueType}
                        copyable={column.copyable}
                        ellipsis={column.ellipsis}
                      >
                        {jsonKeysToValue(reportConfig, column.dataIndex)}
                      </ProDescriptions.Item>
                    ) : (
                      <></>
                    ),
                  )}
                </ProDescriptions>
              ))}
            </>
          ) : (
            <></>
          )}
        </div>
      </Drawer>
    </>
  );
};

function jsonKeysToValue(jsonData, dataIndex) {
  if (!(jsonData instanceof Object)) {
    throw 'Not valid argument:jsonData:' + jsonData + ', dataIndex:' + dataIndex;
  }
  let data = jsonData;
  dataIndex.forEach((index) => {
    if (!data) {
      return '';
    }
    data = data[index];
    if (typeof data === "object" && Array.isArray(data)){
      let str = '';
      let list = [];
      data.forEach(d=>{

        list. push(<Tag>{d} </Tag>)
      });
      data = list;
    }
  });
  return data;
}

function jsonPathToValue(jsonData, path) {
  if (!(jsonData instanceof Object) || typeof path === 'undefined') {
    throw 'Not valid argument:jsonData:' + jsonData + ', path:' + path;
  }
  path = path.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
  path = path.replace(/^\./, ''); // strip a leading dot
  var pathArray = path.split('.');
  for (var i = 0, n = pathArray.length; i < n; ++i) {
    var key = pathArray[i];
    if (key in jsonData) {
      if (jsonData[key] !== null) {
        jsonData = jsonData[key];
      } else {
        return null;
      }
    } else {
      return null;
    }
  }
  if (typeof jsonData === 'object' && Array.isArray(jsonData)) {
    let result = [];
    jsonData?.forEach((utmCode) => {
      result.push(<Tag>{utmCode} </Tag>);
    });
    return result;
  }
  return jsonData;
}

export default AdsChannel;
