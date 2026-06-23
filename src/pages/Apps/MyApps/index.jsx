import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Divider, Form,
  Input,
  List,
  message,
  Popover,
  Row,
  Space,
} from 'antd';
import { appList, downloadLicenseList, modifyAppID, productList, saveApp } from '@/services/ant-design-pro/api';
import React, { useEffect, useRef, useState } from 'react';
import styles from '@/global.less';
import {
  ActionType, BetaSchemaForm,
  ModalForm,
  PageContainer,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import MoreOutlined from '@ant-design/icons/es/icons/MoreOutlined';
import { useRequest, useUpdateEffect } from 'ahooks';
import useUrlState from '@ahooksjs/use-url-state';

const msgBox = message;
const { Search } = Input;
const link = {
  ios: 'https://apps.apple.com/us/app/',
  android: 'https://play.google.com/store/apps/details?id=',
};
const namespace = {
  ios: 'iOS App ID',
  android: 'App Namespace',
};
const Apps = () => {
  const [params, setParams] = useUrlState({ accessAppid: undefined, platform: undefined, add: undefined });
  const [selectId, setSelectId] = useState(-1);
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState('android');

    const [loading, setLoading] = React.useState(false);
    const [datas, setDatas] = React.useState([]);
    const [createModalOpen, handleModalOpen] = useState(false);
    const formRef = useRef();
    const [tableParams, setTableParams] = useState({
      pagination: {
        current: 1,
        pageSize: 10,
      },
    });
    const onSearch = async (value) => {
      setLoading(true);
      let {data} = await appList({text: value, accessAppid: params.accessAppid, ...tableParams});
      setTableParams({
        ...tableParams,
        pagination: {
          ...tableParams.pagination,
          total: data?.total,
        }
      });

    setDatas(data?.records);
    setLoading(false);
  };
  const onProductSearch = async (value) => {
    let { data } = await productList({ text: value });
    let list = [];
    data?.records.forEach(({ title, encoding }) => {
      list.push({ label: title || encoding, value: encoding });
    });
    return list;
  };
  /**
   * @en-US Add node
   * @zh-CN 添加节点
   * @param fields
   */
  const handleSave = async (fields) => {
    const hide = message.loading('adding...');
    try {
      await saveApp({ ...fields, accessAppid: params.accessAppid });
      hide();
      message.success('Added successfully');
      return true;
    } catch ({ message, response }) {
      let msg = response?.data?.message || message;
      console.log(msg);
      msgBox.error(`Adding failed, ${msg}!`);
      hide();
      return false;
    }
  };
  let [modifyAppIdForm] = Form.useForm();
  const content = (row) => {
    let url = link[row?.platform] + row?.appBasePath + row?.appNamespace;

    return (
      <div style={{  gap: 5 }}>
        <Button type="link" htmlType="button" className={`${styles['action-popover-button']}`}>
          <a target={'_blank'} href={url}>
            Go to store
          </a>
        </Button>
        <ModifyAppIdModal rowValues={row} form={modifyAppIdForm} reload={()=>{
          onSearch(null);
        }}>
          <Button disabled={!row?.update} type="link" htmlType="button" onClick={()=>{
            modifyAppIdForm.setFieldsValue(row);
          }} className={`${styles['action-popover-button']}`}>
            Change AppID
          </Button>
        </ModifyAppIdModal>
      </div>
    );
  };
  const handleOpenChange = (id, flag) => {
    setSelectId(id);
    setOpen(flag);
  };
  useEffect(() => {
    setTimeout(onSearch, 100);
    if (params.add) {
      const nextPlatform =
        params.platform === 'ios' || params.platform === 'android'
          ? params.platform
          : 'android';
      setPlatform(nextPlatform);
      setTimeout(() => {
        formRef.current?.setFieldsValue({ platform: nextPlatform });
        handleModalOpen(true);
      }, 150);
      setParams({ ...params, add: undefined });
    }
  }, []);

  let namespaceStr = namespace[platform];
  return (
    <PageContainer className={`${styles['page-container']} ${styles['list-page']}`}>
      <Row>
        <Col span={16}>
          <Space>
            <Search
              className={`${styles['search-input']}`}
              placeholder="Search for app name, app lD, or app brand bundle"
              size="large"
              allowClear
              onSearch={onSearch}
            />
            <Button
              className={`${styles['add-btn']}`}
              type="primary"
              onClick={() => handleModalOpen(true)}
            >
              + ADD APPS
            </Button>
          </Space>
        </Col>
      </Row>
      <Row>
        <Col span={24} className={`${styles['list-title']}`}>
          All Apps
        </Col>
      </Row>
      <Row>
        <Col>
          <List
            grid={{
              gutter: 16,
              column: 2,
            }}
            pagination={tableParams.pagination}
            dataSource={datas}
            renderItem={(item) => {
              let LogoAvatar = ()=>{
                return <div className={styles.logoAvatarWrapper}>
                  <Avatar shape="square" className={styles.flagLogo} size={96} src={item.logo}>
                    {item.platform}
                  </Avatar>
                  {item.platform?<Avatar shape="circle" className={styles.flag} size={30} src={`/img/${item.platform}.png`}/>:<></>}
                </div>
              };
              return (
                <List.Item bordered={true} key={item.title} size={'large'} actions={[]}>
                  <Card style={{ width: 520, marginTop: 16 }}>
                    <List.Item.Meta
                      avatar={
                        LogoAvatar()
                      }
                      title={<h2>{item.appName}</h2>}
                      description={
                        <Row>
                          <Col span={23}>
                            <div>
                              <div>{item.appNamespace}</div>
                              <div>AppID: {item.deviceKey}</div>
                            </div>
                          </Col>
                          <Col span={1}>
                            <Popover
                              placement="bottomRight"
                              destroyTooltipOnHide={true}
                              ref={this}
                              trigger="click"
                              open={open && item?.id === selectId}
                              onOpenChange={(newOpen) => handleOpenChange(item?.id, newOpen)}
                              overlayStyle={{ borderRadius: '14px' }}
                              overlayClassName={`${styles['action-popover-content']}`}
                              color={`#4090F7`}
                              content={content(item)}
                            >
                              <MoreOutlined />
                            </Popover>
                          </Col>
                        </Row>
                      }
                    />
                  </Card>
                </List.Item>
              );
            }}
          />
        </Col>
      </Row>
      <ModalForm
        title="App Config"
        width="400px"
        formRef={formRef}
        open={createModalOpen}
        onOpenChange={handleModalOpen}
        onValuesChange={(changeValues, values) => setPlatform(values?.platform)}
        onFinish={async (value) => {
          const success = await handleSave(value);
          if (success) {
            handleModalOpen(false);
            onSearch(null);
          }
        }}
      >
        <ProFormText name="id" hidden={true} />
        <ProFormText
          label="App Name"
          placeholder="Please enter the App Name"
          rules={[
            {
              required: true,
              message: 'Please enter the App Name!',
            },
          ]}
          width="md"
          name="appName"
        />
        <ProFormSelect
          name="platform"
          label="Platform"
          options={[
            { label: 'Android', value: 'android' },
            { label: 'iOS', value: 'ios' },
          ]}
          initialValue={platform}
          width="md"
          placeholder="Please select a Platform"
          rules={[{ required: true, message: 'Please select your Platform!' }]}
        />
        <ProFormText
          label={namespaceStr}
          placeholder={`Please enter the ${namespaceStr}`}
          rules={[
            {
              required: true,
              message: `Please enter the ${namespaceStr}!`,
            },
          ]}
          width="md"
          name="appNamespace"
        />

        {/*<ProFormSelect*/}
        {/*  name="accessAppid"*/}
        {/*  label="Product"*/}
        {/*  showSearch*/}
        {/*  debounceTime={300}*/}
        {/*  request={async ({ keyWords }) => {*/}
        {/*    return onProductSearch(keyWords);*/}
        {/*  }}*/}
        {/*  width="md"*/}
        {/*  placeholder="Please select a Product"*/}
        {/*  rules={[{ required: true, message: 'Please select your Product!' }]}*/}
        {/*/>*/}
      </ModalForm>
    </PageContainer>
  );
};
export default Apps;



let ModifyAppIdModal = ({ rowValues, children,form, reload}) => {


  let $save = useRequest(modifyAppID, {
    manual: true,
    onSuccess:()=>{
      if (reload){
        reload();
      }
    }
  });
  useEffect(() => {
    form.setFieldsValue(rowValues);
  });



  return (
    <>
      <BetaSchemaForm
        title=" "
        form={form}
        trigger={children}
        width={400}
        modalProps={{ destroyOnClose: true }}
        loading={$save.loading}
        layoutType={'ModalForm'}
        onFinish={async (values) => {
          $save.run({ id: rowValues.id,...values });
          return true;
        }}
        columns={[
          {
            title: 'New AppID',
            dataIndex: 'deviceKey',
            formItemProps: {
              style:{
                marginBottom: 0
              },
              rules: [
                {
                  required: true,
                  message: 'Please input your AppID!',
                },
              ],
            },
            width: 'md',
          },
          {
            fieldProps:{
              noStyle: true
            },
            renderFormItem: () => (
              <div style={{fontSize: '0.8em', color: '#c5c5c5'}}>AppID can only be changed once.</div>
            ),
          },
        ]}
      />
    </>
  );
};
