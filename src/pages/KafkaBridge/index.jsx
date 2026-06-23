import {BetaSchemaForm, ModalForm, PageContainer, ProDescriptions, ProFormText} from '@ant-design/pro-components';
import {Button, Col, Dropdown, Flex, List, message, Modal, Row, Space, Switch, Tooltip} from 'antd';

import styles from './index.less';
import React, {useEffect, useRef, useState} from 'react';
import {useBoolean, useRequest} from 'ahooks';
import {MoreOutlined} from '@ant-design/icons';
import {
  createOrder,
  downloadLicenseList,
  getLicense,
  getLicenseList,
  getProduct,
  getProductPrice,
  saveLicense
} from '@/services/ant-design-pro/api';
import {hostName, toPayUrlUrl} from '@/config/WebConfig';
import {saveAs} from 'file-saver';
import SubcribeCard from '@/components/SubcribeCard';
import {getUrlParams} from '@/utils/utils';
import qs from 'querystring';
import QuestionCircleOutlined from "@ant-design/icons/es/icons/QuestionCircleOutlined";

const link = hostName + toPayUrlUrl;


export default () => {

  let {data = {}} = useRequest(getLicenseList);
  let [open, {toggle}] = useBoolean(false);
  let [purchaseCompleteData, setPurchaseCompleteData] = useState({});
  let viewType = '';

  if (data?.token?.length > 0) {
    viewType = "LICENSE";
  } else if (Object.keys(data).length > 0) {
    viewType = "ALL"
  }
  let param = qs.parse(getUrlParams(), "&", "=");
  let $get = useRequest(() => getLicense(param?.id), {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {
      setPurchaseCompleteData(data);
      toggle(true);
    },
  });

  useEffect(() => {
    if (param?.status === "1") {
      $get.run();
    } else if (param?.status === "0") {
      message.error("Subscribe Failure")
    }
  }, []);
  return (
    <PageContainer>
      <div>
        <Flex justify="flex-end">
          <Space>
            <Renewal viewType={viewType}>
              <Button type="primary" size={'large'}>
                <div>+ Buy Now</div>
              </Button>
            </Renewal>
            <div style={{padding: '20px'}}>

            </div>
          </Space>
        </Flex>
        <Row>
          <h2>Authorization Token</h2>
        </Row>

        <div style={{paddingTop: '20px'}}>
          <List
            grid={{gutter: 10, column: 2, xs: 1, sm: 1, md: 2, lg: 2, xxxl: 3}}
            dataSource={data.token}
            renderItem={(item) => (
              <List.Item bordered={true} size={'large'}>
                <ACard data={item}/>
              </List.Item>
            )}
          />
        </div>
      </div>
      <div>
        <Flex justify="flex-end">
          {/* <Space>
                <TriggerModal>
                <Button type="primary" size={'large'}>
                  Buy Licence
                </Button>
              </TriggerModal>
            <div style={{ padding: '20px' }} >

            </div>
          </Space>*/}
        </Flex>
        <Row>
          <h2>Licenses</h2>
        </Row>

        <div style={{paddingTop: '20px'}}>
          <List
            grid={{gutter: 60, column: 2, xs: 1, sm: 1, md: 2, lg: 2, xxxl: 3}}
            dataSource={data.licenses}
            renderItem={(item) => (
              <List.Item bordered={true} size={'large'}>
                <ACard data={item}/>
              </List.Item>
            )}
          />
        </div>
      </div>
      <PurchaseComplete open={open} data={purchaseCompleteData} onOpenChange={(value) => {
        toggle(value)
      }}/>

    </PageContainer>
  );
};

let TriggerModal = ({children}) => {


  let $save = useRequest(saveLicense, {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {

    },
  });
  return (
    <>
      <BetaSchemaForm
        trigger={children}
        width={400}
        modalProps={{destroyOnClose: true}}
        loading={$save.loading}
        layoutType={'ModalForm'}
        onFinish={async (values) => {
          $save.run(values);
          return true;
        }}
        columns={[
          {
            title: 'ID',
            dataIndex: 'mid',
            formItemProps: {
              rules: [
                {
                  required: true,
                  message: 'Please input your ID!',
                },
              ],
            },
            width: 'md',
          },
          {
            title: 'Expire Date',
            dataIndex: 'expireDate',
            valueType: 'date',
            formItemProps: {
              rules: [
                {
                  required: true,
                  message: 'Please input your Expire Date!',
                },
              ],
            },
            width: 'md',
          },
        ]}
      />
    </>
  );
};
const toPayWindow = (url) => {
  const newPage = window.open();
  setTimeout(() => {
    if (newPage) {
      newPage.location.href = url;
    } else {
      message.warning("Failed to subscribe. Try again later.");
    }
  }, 100)
};
let Renewal = ({viewType, dataId, children}) => {
  if (!viewType) {
    return <div/>
  }

  let isAll = viewType === 'ALL';
  const [intervalType, setIntervalType] = useState("quarterly");
  const [type, setType] = useState("LICENSE");
  const [purchaseViewOpen, setPurchaseViewOpen] = useState(false);
  const [renewalOpen, setRenewalOpen] = useState(false);
  const switchOnClick = (value, type) => {
    if (value) {
      setIntervalType(type);
    } else if (intervalType === 'quarterly') {
      setIntervalType('annually');
    } else if (intervalType === 'annually') {
      setIntervalType('quarterly');
    }
  };

  const formRef = useRef();
  let result = [];
  let {data = []} = useRequest(() => getProduct(viewType));
  result = data;
  return (
    <div>
      <PurchaseView formRef={formRef} dataId={dataId} intervalType={intervalType} type={type} open={purchaseViewOpen}
                    onOpenChange={(value) => {
                      setPurchaseViewOpen(value)
                    }}/>

      <ModalForm
        width={isAll ? 730 : 460}
        title={'KafkaBridge'}
        trigger={children}
        submitter={{
          render: (props, defaultDoms) => [],
        }}
        onOpenChange={(value) => {
          setRenewalOpen(value)
        }}
        open={renewalOpen}
      >
        <p>
          Seamlessly sync Kafka data between cloud environments, guaranteeing ordered, lossless
          transmission with integrated CDN and compression technologies to cut costs by over 80%
          without the need for dedicated lines.
        </p>
        <div className={styles.toolbar}>
          <div className={styles.switchLabel}>
            <span>Quarterly</span>
            <Switch checked={intervalType === 'quarterly'} onClick={(value) => switchOnClick(value, 'quarterly')}/>
          </div>
          <div className={styles.switchLabel}>
            <span>Annually</span>
            <Switch checked={intervalType === 'annually'} defaultChecked={true}
                    onClick={(value) => switchOnClick(value, 'annually')}/>
          </div>
        </div>
        <div className={styles.subgroup}>
          {
            result.map((item) => (
              <SubcribeCard
                className={styles.sub}
                title={item?.productName}
                subtitle={item?.explains}
                price={item?.price}
                color="#4067F7"
                // linkUrl={link}
                dataCode={item?.code}
                btnClick={async function (e, {dataCode}) {
                  setType(dataCode);
                  if (dataCode === 'LICENSE' && !dataId) {
                    setRenewalOpen(false);
                    setPurchaseViewOpen(true);
                  } else {

                    let {toPayUrl, msg} = await createOrder({id: dataId, type: dataCode, intervalType});
                    if (toPayUrl) {
                      const newPage = window.open();
                      if (newPage) {
                        newPage.location.href = toPayUrl;
                      } else {
                        message.warning("Failed to subscribe. Try again later.");
                      }
                    } else {
                      // newPage.close();
                      message.warning(msg);
                    }
                  }
                }}
                intervalType={intervalType}
                image={item?.image}
              />

            ))

          }


        </div>
      </ModalForm>


    </div>
  );
};


let PurchaseView = ({dataId, type, formRef, open, onOpenChange, intervalType, children}) => {
  let result = {};
  if (open) {
    let {data = {}} = useRequest(() => getProductPrice(type, intervalType));
    result = data;
  }

  return (
    <ModalForm
      width={730}
      title={'Purchase Detail'}
      trigger={children}
      formRef={formRef}
      target={'_blank'}
      action={`${link}`}
      method="post"
      open={open}
      layout={"horizontal"}
      onOpenChange={onOpenChange}
      submitter={{
        render: (props, defaultDoms) => {
          return [
            <Button size={'large'} type="primary" block variant="solid" className={styles.PurchaseViewBtn}
                    onClick={() => {
                      props.submit();
                    }}>Confirm and Pay {result?.currency}{result?.totalAmount}</Button>
          ];
        },
      }}

      onFinish={async (value) => {

        let {toPayUrl, msg} = await createOrder({id: dataId, type, intervalType, ...value});
        if (toPayUrl) {
          let newPage = window.open();
          if (newPage) {
            newPage.location.href = toPayUrl;
          } else {
            message.warning("Failed to subscribe. Try again later.");
          }
        } else {
          message.warning(msg);
        }
        onOpenChange(false);
      }}
    >

      <div className={styles.PurchaseView}>
        <Row className={styles.PurchaseViewTop}>
          <Col span={4}>
            <div className={styles.PurchaseViewImage}>
              <img src={"/img/license-svgrepo-com-blue.png"} alt={"License"}/>
            </div>
          </Col>
          <Col span={14} className={styles.PurchaseViewTopContent}>
            <Row className={styles.PurchaseViewTopRow}>
              <Col span={24}>
                <div className={styles.PurchaseViewTopTitle}>License For Server (Quarterly)</div>
              </Col>
            </Row>
            <Row className={styles.PurchaseViewTopRow}>
              <Col span={24}>
                <div className={styles.PurchaseViewChangePlan}>Change Plan</div>
              </Col>
            </Row>
          </Col>
          <Col span={6}>
            <div className={styles.PurchaseViewTopRight}>
              {result?.currency}{result?.unitAmount}<span
              className={styles.PurchaseViewTopRightMouths}>/mouth</span> X {result?.months}
            </div>
          </Col>
        </Row>

        <Row className={styles.PurchaseViewSubTotal}>
          <Col span={3} className={styles.PurchaseViewSubTotalText}>Sub total</Col>
          <Col span={18} className={styles.PurchaseViewDivider}>
            <div style={{width: '100%', borderTop: '2px dashed #D9E1E7'}}/>
          </Col>
          <Col span={3}
               className={[styles.PurchaseViewSubTotalText, styles.PurchaseViewTotalAmount]}> {result?.currency}{result?.totalAmount}</Col>
        </Row>
        <Row className={styles.PurchaseViewSubTotal}>
          <Col> <ProFormText
            width="lg"
            name="mid"
            required
            addonBefore={<span>Enter Your Server Machine ID:</span>}
            addonAfter={<a target={'_blank'} style={{color: '#838586'}}
                           href={'https://github.com/DLinkSDK/kafka-bridge/blob/main/Software-License-Activation.md'}><QuestionCircleOutlined/></a>}
            label=""
            placeholder="Enter Your Server Machine ID"
            rules={[{required: true, message: 'Enter Your Server Machine ID'}]}
          /></Col>
        </Row>
      </div>
    </ModalForm>
  );
};


let ACard = ({data}) => {

  let $download = useRequest(downloadLicenseList, {
    manual: true,
    onSuccess: (data) => {
      let blob = new Blob([data], {type: 'text/plain;charset=utf-8'});
      saveAs(blob, 'license.txt');
    },
  });


  let menuBtn = [];
  if (data?.type === 'LICENSE') {
    menuBtn.push({
      key: '2',
      label: 'Download',
      onClick: () => {
        $download.run(data?.id);
      },
    })
  }
  menuBtn.push({
    key: '3',
    label: (
      <Renewal viewType={data?.type} dataId={data?.id}>
        <div>Renewal</div>
      </Renewal>
    ),
  });

  return (
    <div className={styles.Card}>
      <div className={styles.LogoWrapper}>
        <img border={0} src={data?.logo} className={styles.Logo}/>
      </div>
      <div className={styles.Head}>
        <ProDescriptions column={1}>
          <ProDescriptions.Item
            label={data?.type === 'LICENSE' ? 'ID' : ''}
            copyable={data?.type !== 'LICENSE'}
            ellipsis={true}
            valueType="text"
          >
            {data?.mid ?? 'Unknown'}
          </ProDescriptions.Item>
        </ProDescriptions>
        {/* <Tooltip placement="top" title={data?.mid ?? 'Unknown'} >
          <div className={styles.Title}>{
            data?.type==='LICENSE'? 'ID:':''}  {data?.mid ?? 'Unknown'} </div>
        </Tooltip>*/}
        <Tooltip placement="top" title={data?.expireDate ?? 'Unknown'}>
          <div className={styles.Subtitle}>Expire Date: {data?.expireDate ?? 'Unknown'}</div>
        </Tooltip>
      </div>
      {
        (<div className={styles.More}>
          <Dropdown
            menu={{
              items: menuBtn,
            }}
          >
            <a onClick={(e) => e.preventDefault()}>
              <Space>
                <MoreOutlined style={{fontSize: 24, color: '#3E3957'}}/>
              </Space>
            </a>
          </Dropdown>
        </div>)
      }

    </div>
  );
};

let PurchaseComplete = ({data, open = false, onOpenChange}) => {
  let $download = useRequest(downloadLicenseList, {
    manual: true,
    onSuccess: (data) => {
      let blob = new Blob([data], {type: 'text/plain;charset=utf-8'});
      saveAs(blob, 'license.txt');
    },
  });
  return (
    <Modal
      width={820}
      open={open}
      footer={[]}
      onCancel={onOpenChange}
      styles={{content: {padding: 0, borderRadius: 14}}}
    >
      <div className={styles.PurchaseComplete}>
        <div className={styles.PurchaseCompleteTop}>
          <div className={styles.PurchaseCompleteBG}>
            <img src={"/img/background.png"} alt=""/>
          </div>
          <div className={styles.PurchaseCompleteHeader}>
            <div className={styles.PurchaseCompleteLeft}>
              <div className={styles.PurchaseCompleteTitle}>Congratulations</div>
              <div className={styles.PurchaseCompleteSubTitle}>Purchase Complete</div>
            </div>
            <div className={styles.PurchaseCompleteRight}>
              {
                data?.type === "LICENSE" ? (<Button size={'large'} onClick={() => {
                  $download.run(data?.id);
                }}>View License</Button>) : ("Token: " + data?.mid)

              }

            </div>
          </div>
        </div>
        <div className={styles.PurchaseCompleteFooter}>
          <span className={styles.PurchaseCompleteLabel}>License For Server (Quarterly)</span>
          <span className={styles.PurchaseCompleteValue}>Expire Date: {data?.expireDate}</span>
        </div>
      </div>
    </Modal>
  );
};
