import React, {useEffect, useState} from 'react';
import {Button, Card, Col, Divider, Form, message, Row, Modal, Tooltip} from 'antd';
import {getConfigDetail, productList, saveConfigDetail, sendPushApiTest} from '@/services/ant-design-pro/api';
import {
  ActionType,
  ModalForm,
  PageContainer,
  ProForm,
  ProFormGroup,
  ProFormRadio,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProList,
} from '@ant-design/pro-components';
// import styles from "@/global.less";
import GlobalConfigStyles from './GlobalConfig.less';
import {FormGroup, FormLabelR, FormTitle} from '@/components/Title';
import {useRequest, useTimeout} from 'ahooks';
import useUrlState from '@ahooksjs/use-url-state';
import classNames from 'classnames';
import {CheckOutlined, CopyOutlined} from '@ant-design/icons';
import {CopyToClipboard} from 'react-copy-to-clipboard';
import {reattributionRulePaging, reattributionRuleSave, reattributionRuleDel, utmList} from "../../services/ant-design-pro/api";
import {strJoin} from "../../utils/utils";
import QuestionCircleOutlined from "@ant-design/icons/es/icons/QuestionCircleOutlined";
import styles from "@/components/Title/index.less";

const onProductSearch = async (value) => {
  let {data} = await productList({text: value});
  let list = [];
  data?.records.forEach(({id, title, encoding, appPlatforms}) => {
    list.push({label: title || encoding, value: id, appPlatforms});
  });
  return list;
};

const SecretKey = ({name, text, placeholder}) => {
  const [delay, setDelay] = useState(undefined);
  const clear = useTimeout(() => setDelay(undefined), delay);

  return (
    <div className={classNames(GlobalConfigStyles.SecretKey, 'pro-field-lg')}>
      <ProFormText noStyle readonly={true} width="lg" name={name} placeholder={placeholder}/>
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

const GlobalConfig = (props) => {
  let [params, setParams] = useUrlState({encoding: undefined});
  let [customPostback, setCustomPostback] = useState(false);
  let [customReattributionView, setCustomReattributionView] = useState(false);
  let [pushApi, setPushApi] = useState(false);

  let $save = useRequest(
    async (values) => {
      values = {accessAppid: params.encoding || values.accessAppid, ...values};
      await saveConfigDetail(values);
    },
    {
      manual: true,
      onError: (err) => {
        message.error(err.message);
      },
    },
  );
  let [form] = Form.useForm();
  let {data, loading} = useRequest(async () => await getConfigDetail(params.encoding), {
    refreshDeps: [params.encoding],
    onSuccess: (data) => {
      form.setFieldsValue(data);
      setCustomPostback(data?.customPostback || false)
      setCustomReattributionView(data?.customReattribution || false);
      setPushApi(data?.pushApi || false);
    },
    onError: (err) => {
      message.error(err.message);
    },
  });

let userInfoTopicExtra = `Partitions: ${data?.userUpdateTopicPartitions}` +(data?.userUpdateTopicPort? `, Port: ${data?.userUpdateTopicPort}`:'');
let postbackTopicExtra = `Partitions: ${data?.postbackTopicPartitions}` +(data?.postbackTopicPort? `, Port: ${data?.postbackTopicPort}`:'');
  return (
    <PageContainer>

      <Row>
        <Col span={24}>
          <Card
            style={{
              borderRadius: 8,
            }}
          >
            <ProForm
              form={form}
              loading={loading}
              onValuesChange={(values, allValues) => {
                $save.run(values);
              }}
              submitter={{
                resetButtonProps: {
                  style: {
                    // 隐藏重置按钮
                    display: 'none',
                  },
                },
                submitButtonProps: {
                  style: {
                    // 隐藏重置按钮
                    display: 'none',
                  },
                },
              }}
            >
              <FormGroup title={'SDK Authentication'}>
                <FormTitle
                  label="Account ID"
                  extra={'Account ID to authenticate events sent by the app to the Dlink platform'}
                />
                <SecretKey text={data?.accessAppid} name="accessAppid" placeholder={'Account ID'}/>
                <br/>
                <FormTitle
                  label="Dev Token"
                  extra={'Key to authenticate events sent by the app to the Dlink platform'}
                />
                <SecretKey text={data?.secretKey} name="secretKey" placeholder={'Dev Token'}/>
              </FormGroup>
              <Divider/>
              <FormGroup title={'Attribution'}>
                <FormTitle
                  label="Re-attribution window"
                  extra={
                    "Select the number of days after the first install that reinstalls aren't attributed as new installs"
                  }
                />
                <ProFormSelect
                  width="md"
                  placeholder="Please Select"
                  name={'attributionMatchDay'}
                  initialValue={90}
                  options={[
                    {
                      label: '90 days (3 months)',
                      value: 90,
                    },
                    {
                      label: '30 days (1 months)',
                      value: 30,
                    },
                    {
                      label: '14 days',
                      value: 14,
                    },
                    {
                      label: '7 days',
                      value: 7,
                    },
                    {
                      label: '3 days',
                      value: 3,
                    },
                    {
                      label: '1 days',
                      value: 1,
                    },
                  ]}
                />
                <FormLabelR label="Enable view-through attribution via probabilistic modeling">
                  <ProFormSwitch noStyle name="viewThroughAttribution" width="md"/>
                </FormLabelR>
                <FormLabelR label="Re-engagement attribution">
                  <ProFormSwitch noStyle name="reattribution" width="md"/>
                </FormLabelR>

         {/*       <FormLabelR label="Conversion-time attribution">
                  <ProFormSwitch noStyle name="conversionTimeAttribution" width="md"/>
                </FormLabelR>*/}

                <FormTitle
                  label="Minimum time between re-engagement conversions"
                  extra={
                    'Set the time frame after a re-engagement conversion occurs that additional re-engagement events will be ignored'
                  }
                />
                <ProFormRadio.Group
                  fieldProps={{
                    size: 'large',
                  }}
                  name="reconversionsTimeUnit"
                  initialValue="None"
                  options={[
                    {
                      label: 'None',
                      value: 'None',
                    },
                    {
                      label: 'Hours',
                      value: 'Hours',
                    },
                    {
                      label: 'Days',
                      value: 'Days',
                    },
                  ]}
                />

                <FormTitle
                  label="Start MMP SDK"
                  extra={''}
                />
                <ProFormRadio.Group
                  fieldProps={{
                    size: 'large',
                  }}
                  name="initAf"
                  initialValue="based"
                  options={[
                    {
                      label: <div>Based on DLink Attribution<Tooltip placement="topLeft" title={' Start MMP only for installations without clear attribution from DLink.'} ><QuestionCircleOutlined /></Tooltip></div>,
                      value: 'based',
                    },
                    {
                      label: 'All Installations',
                      value: 'all',
                    },
                  ]}
                />

              </FormGroup>

              <Divider/>

              {data?.customPostbackFunction?(<div> <FormGroup title={'Postback'}>
                  <FormTitle
                    label="Event Fetch Config"
                    extra={
                      "Fetch events' data and post them back to the advertising channels independently."
                    }
                  />

                  <FormLabelR label="Enable Event Fetching">
                    <ProFormSwitch noStyle name="customPostback" width="md" fieldProps={
                      {
                        onChange(value) {
                          setCustomPostback(value);
                        }
                      }}/>
                  </FormLabelR>

                  {
                    customPostback ? (<div><FormTitle
                      label="Event Fetch Component"
                      extra={
                        <div>For detailed instructional tutorials, see <a target={'_blank'}
                                                                          href={'https://github.com/EganSDK/kafka-bridge'}>GitHub</a>.
                        </div>
                      }
                    />
                      <FormTitle label="Our Service URL" extra={""}/>
                      <SecretKey text={data?.dataServerURL} name="dataServerURL"/>
                      <br/>
                      <FormTitle label={  <div>KafkaBridge Authorization Token
                        <a target={'_blank'} style={{color:'#838586'}} href={'#/kafkaBridge'}><QuestionCircleOutlined /></a>
                      </div>} extra={""}/>
                      <SecretKey text={data?.cloudFrontToken} name="cloudFrontToken"/>
                      <br/>
                      {/*     <FormTitle label="Your Amazon CloudFront URL:"  extra={ "" }/>
                    <ProFormText  width="lg" text={data?.cloudFrontUrl} name="cloudFrontUrl" />*/}
                      <FormTitle label=" User Info Update Topic" extra={userInfoTopicExtra}/>
                      <ProFormText width="lg" text={data?.userUpdateTopic} name="cloneUserUpdateTopic"/>
                      <FormTitle label="Postback Topic" extra={postbackTopicExtra}/>
                      <ProFormText width="lg" text={data?.postbackTopic} name="clonePostbackTopic"/>

                    </div>) : <div/>
                  }

                </FormGroup>
                <Divider/></div>):<div/>}

              <FormGroup title={'Push API'}>
                <FormTitle
                  label=""
                  extra={
                    ""
                  }
                />
                <FormLabelR label="Endpoint Settings">
                  <ProFormSwitch noStyle name="pushApi" width="md" fieldProps={
                    {
                      onChange(value) {

                        setPushApi(value);
                      }
                    }}/>
                  <div>{pushApi}</div>
                </FormLabelR>
                {

                  pushApi ? <EndpointSettings data={data} form={form}/> : <div/>
                }

              </FormGroup>
              <Divider/>
              <FormGroup title={'Advanced Settings'}>
                <FormTitle
                  label=""
                  extra={
                    ""
                  }
                />
                <FormLabelR label="Custom Re-attribution">
                  <ProFormSwitch noStyle name="customReattribution" width="md" fieldProps={
                    {
                      onChange(value) {

                        setCustomReattributionView(value);
                      }
                    }}/>
                  <div>{customReattributionView}</div>
                </FormLabelR>

                {
                  customReattributionView ? <CustomReattribution/> : <div/>
                }

              </FormGroup>
            </ProForm>
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

const platformsPixelText = {
  FB: "Facebook Dataset ID",
  TT: "TikTok Pixel Code",
  SNAP: "SnapChat Pixel ID",

};
const symbolText = {
  regex:  "A rule is triggered when the value of a selected field is matched by a regular expression.",
    '=':  "A rule is triggered when the value of a selected field exactly matches the specified text.",
  contains:  "A rule is triggered when the value of a selected field includes a specific text"

};
const ruleTypes={0: "Set Event Rule", 1: "Set Field Rule", 2: "Set User Rule"}
const SUBSCRIBERS = {
  0:[
    {
      label: 'Yes',
      value: 1,
    },
    {
      label: 'No',
      value: 0,
    },
    {
      label: 'Don\'t care',
      value: 2,
    },
  ],
  1:[
    {
      label: 'Yes',
      value: 1,
    },
    {
      label: 'No',
      value: 0,
    },
    {
      label: 'Don\'t care',
      value: 2,
    },
  ],
  2:[
    {
      label: 'Yes',
      value: 1,
    },
    {
      label: 'No',
      value: 0,
    }
  ]
};
const EndpointSettings = ({data,form}) => {


  let $sendTest = useRequest(
    async(values) => await sendPushApiTest(values)
   ,
    {
      manual: true,
      onSuccess: (data) => {
        if (data){
          message.success("Test push api successfully");
        }else {
          message.error("Test push api failure");
        }
      },
      onError: (err) => {
        message.error(err.message);
      },
    },
  );

  return <div>
    <div style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
      <div style={{lineHeight:'2rem'}}>Endpoint URL{/*(<span style={{fontSize:'0.8rem'}}>POST</span>)*/}*</div>
      <div>
        <ProFormText width="lg" placeholder={'https://your-endpoint-url.com/push'}  text={data?.pushApiUrl} name="pushApiUrl"/>
      </div>
      <div> <Button type="primary" key="primary" onClick={() => {
        $sendTest.run(form.getFieldsValue());
      }}>
        Send test
      </Button></div>
    </div>

    <FormTitle label="Event Type"/>
    <div style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
      <div style={{lineHeight:'1.5rem'}}>First-open</div>
      <div>
        <ProFormSwitch noStyle name="firstOpenNotify" width="md"/>
      </div>
    </div>
    <div style={{ padding: '5px 0',display: 'flex', flexDirection: 'row', gap: '20px' }}>
      <div style={{lineHeight:'1.5rem'}}>Re-open</div>
      <div>
        <ProFormSwitch noStyle name="reopenNotify" width="md"/>
      </div>
    </div>
    <div style={{display: 'flex', flexDirection: 'row', gap: '20px' }}>
      <div style={{lineHeight:'1.5rem'}}>Conversion</div>
      <div>
        <ProFormSwitch noStyle name="conversionNotify" width="md"/>
      </div>
    </div>

  </div>
};


const RuleModal = ({open, form, onOpenChange, ruleType, defaultPlatforms, defaultSymbol}) => {
  let [platforms, setPlatforms] = useState();
  let [symbol, setSymbol] = useState();

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title={ruleTypes[ruleType||0]}
        width="500px"
        form={form}
        open={open}
        onOpenChange={(v) => {
          if (v){
            setSymbol(defaultSymbol);
          }
          onOpenChange(v);
        }}

        onFinish={async (value) => {
          if (ruleType === 2) {
            value.fieldName = '';
          }else {
            value.fieldName = strJoin(value.fieldName, ',');
          }
          value.utmCode = strJoin(value.utmCode, ',');
          await reattributionRuleSave(value);
          onOpenChange(false);
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        <ProFormText name="ruleType" hidden={true} width="md"/>
        <ProFormText  name="windowUnit" hidden={true}  width="md"/>

        <ProFormText label="Rule Name" placeholder="Please Input Rule Name" name="name" rules={[
          {
            required: true,
            message: 'Please Input Rule Name!',
          },
        ]}/>
        {
          ruleType === 0 ? (
            <div>
              <ProFormText label="Symbol" hidden={true} name="symbol"/>
              <ProFormSelect
                name="fieldName"
                label="Select Event Type(s)"
                placeholder="Please select Ads Type"
                mode="multiple"
                options={[
                  {label: 'Ad Click', value: 'ButtonClickEvent'},
                  {label: 'Page View', value: 'PageViewEvent'},
                  {label: 'Install', value: 'AppInstallEvent'},
                  {label: 'Open', value: 'AppOpenEvent'},
                  {label: 'Purchase', value: 'PurchaseEvent'},
                  {label: 'Subscribe', value: 'SubscribeEvent'},
                  {label: 'User Detail Changed', value: 'UserDetailChangedEvent'},
                  {label: 'Search', value: 'SearchEvent'},
                  {label: 'Add To Cart', value: 'AddToCartEvent'},
                  {label: 'Add To Wishlist', value: 'AddToWishlistEvent'},
                ]}
              />
              <ProFormSelect
                name="ruleText"
                allowClear={false}
                label="Event Occurred"
                placeholder="Please select Event Occurred"
                options={[
                  {label: 'Yes', value: '1'},
                  {label: 'No', value: '0'},
                ]}
              />

            </div>
          ) : ( ruleType === 1 ? (
            <div>
              <ProFormGroup
                title="Rule"
                collapsible
                style={{
                  gap: '0 32px',
                }}
              >

                <ProFormSelect
                  label="Select Field Name"
                  name="fieldName"
                  width="sm"
                  allowClear={false}
                  placeholder="Please select field Name"
                  options={[
                    {label: 'campaign_name', value: 'campaign_name'},
                    {label: 'campaign_id', value: 'campaign_id'},
                    {label: 'ad_id', value: 'ad_id'},
                    {label: 'ad_name', value: 'ad_name'},
                    {label: 'user_agent', value: 'user_agent'},
                    {label: 'platform', value: 'platform'},
                  ]}
                />

                <ProFormSelect
                  name="symbol"
                  label="Select Symbol"
                  width="xs"
                  allowClear={false}
                  placeholder="Please select Symbol"
                  options={[
                    {label: '=', value: '='},
                    {label: 'contains', value: 'contains'},
                    {label: 'regex', value: 'regex'},
                  ]}
                  onChange={(val)=>{
                    setSymbol(val);
                  }}
                />

                <ProFormText label={<span>Rule Text<br/> <span style={{color: '#838586', fontSize:'12px'}}>{symbolText[symbol]}</span></span>} fieldProps={{ style:{marginBottom:'0'}}} name="ruleText"  rules={[
                  {
                    required: true,
                    message: 'Please Input Rule Text!',
                  },
                ]}/>
              </ProFormGroup>



            </div>

          ):(
            <div>
              <ProFormText label="Symbol" hidden={true} name="symbol"/>
              <ProFormText label="Symbol" hidden={true} name="fieldName"/>
              <ProFormText label="Symbol" hidden={true} name="ruleText"/>

            </div>
          )
          )
        }
        <ProFormSelect

          label="Re-attribution Window"
          placeholder="Please Re-attribution Window"
          name={'attributionWindow'}
          allowClear={false}
          options={[
            {
              label: 'Unavailable',
              value: -1,
            },
            {
              label: '90 days (3 months)',
              value: 90,
            },
            {
              label: '30 days (1 months)',
              value: 30,
            },
            {
              label: '14 days',
              value: 14,
            },
            {
              label: '7 days',
              value: 7,
            },
            {
              label: '5 days',
              value: 5,
            },
            {
              label: '3 days',
              value: 3,
            },
            {
              label: '2 days',
              value: 2,
            },
            {
              label: '1 days',
              value: 1,
            },
          ]}
        />


        <ProFormSelect
          name="utmSource"
          label="Platforms"
          allowClear={false}
          onChange={(value) => {
            setPlatforms(value);
          }}
          placeholder="Please select Platforms"
          options={[
            {label: 'Facebook', value: 'FB'},
            {label: 'TikTok', value: 'TT'},
            {label: 'SnapChat', value: 'SNAP'},
          ]}
        />

        <ProFormSelect
          name="utmCode"
          label={platformsPixelText[platforms || defaultPlatforms]}
          mode="multiple"
          showSearch
          debounceTime={10}
          params={{utmSource: platforms || defaultPlatforms,utmType:'web'}}
          placeholder={`Please select ${platformsPixelText[ platforms || defaultPlatforms]}`}
          request={async ({keyWords, utmSource, utmType}) => {
            let {data} = await utmList({pixelCode: keyWords, utmSource,utmType});
            let list = [];
            data?.records?.forEach(d => {
              list.push({value: d.utmCode, label: d.pixelCode})
            });
            return list;
          }}

        /*  fieldProps={
            {   onSearch(value){
                console.log('search:', value);
              },
              onChange(value) {
                console.log('onChange:', value);
              }
            }}*//>
        <div style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
          <div style={{lineHeight:'2rem'}}>Subscribers</div>
          <div style={{lineHeight:'2rem'}}>  <ProFormRadio.Group
            fieldProps={{
              size: 'large',
            }}
            name="subscribers"
            initialValue="based"
            options={SUBSCRIBERS[ruleType]}
          /></div>
        </div>
      </ModalForm>
    </>
  );
};


const CustomReattribution = () => {
  const [eventRuleForm] = Form.useForm();
  let [eventRuleModalOpen, setEventRuleModalOpen] = useState(false);
  let [listData, setListData] = useState([]);
  let [ruleType, setRuleType] = useState(0);
  let [defaultPlatforms, setDefaultPlatforms] = useState();
  let [defaultSymbol, setDefaultSymbol] = useState();
  const list = async () => {
    let data = await reattributionRulePaging();
    if (data) {
      setListData(data);
    }
  };
  useEffect(() => {
    setTimeout(() => {
      list()
    }, 1)
  }, []);
  return (
    <div>

      <ProList
        rowKey="id"
        headerTitle={<span style={{color:'#838586'}}>Create Rules by Event or Field Settings.</span>}
        dataSource={listData}
        style={{
          width: '600px',
        }}
        metas={{
          title: {
            dataIndex: 'name',
          },
          actions: {
            render: (text, row, index, action) => [
              <a
                onClick={() => {
                  setRuleType(row.ruleType);
                  setDefaultPlatforms(row.utmSource);
                  setDefaultSymbol(row.symbol);
                  setEventRuleModalOpen(true);
                  row.fieldName = row.fieldName.split(',');
                  if ( ''=== row.utmCode ){
                    delete row.utmCode;
                  }else  if ( row.utmCode ){
                    row.utmCode =row.utmCode.split(',');
                  }
                  eventRuleForm.setFieldsValue(row);
                }}
                key="link"
              >
                Edit
              </a>,
                <a
                  onClick={() => {
                  Modal.confirm({
                title: 'Are you sure to delete this Rule?',
                content: '',
                okText: 'Yes',
                    onOk:  async () => {
                      await reattributionRuleDel(row.id);
                      await list();
                    },
                cancelText: 'No',
                })}}
                key="link"
              >
                Delete
              </a>

            ],
          }
        }}
        toolbar={{
          actions: [
            <Button type="primary" key="primary" onClick={() => {
              setRuleType(0);
              setDefaultPlatforms("FB");
              setDefaultSymbol("=");
              setEventRuleModalOpen(true);
              eventRuleForm.setFieldsValue({ruleType: 0, subscribers: 0, utmSource: "FB", symbol: "=", attributionWindow: 7,windowUnit:'days'});
            }}>
              Event
            </Button>,
            <Button type="primary" key="primary" onClick={() => {
              setRuleType(1);
              setDefaultPlatforms("FB");
              setDefaultSymbol("=");
              setEventRuleModalOpen(true);
              eventRuleForm.setFieldsValue({ruleType: 1, subscribers: 0, utmSource: "FB", symbol: "=", attributionWindow: 7,windowUnit:'days'});
            }}>
              Field
            </Button>,
            <Button type="primary" key="primary" onClick={() => {
              setRuleType(2);
              setDefaultSymbol("=");
              setDefaultPlatforms("FB");
              setEventRuleModalOpen(true);
              eventRuleForm.setFieldsValue({ruleType: 2, subscribers: 0, utmSource: "FB", symbol: "=", attributionWindow: -1,ruleText:"1",windowUnit:'days'});
            }}>
              User
            </Button>,
          ],
        }}
      />
      <RuleModal
        form={eventRuleForm}
        open={eventRuleModalOpen}
        ruleType={ruleType}
        defaultPlatforms={defaultPlatforms}
        defaultSymbol={defaultSymbol}
        onOpenChange={async (v) => {
          setEventRuleModalOpen(v);
          await list();
        }}
      />

    </div>


  );
};


export default GlobalConfig;
