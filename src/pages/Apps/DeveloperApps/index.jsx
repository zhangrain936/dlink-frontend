import {
  Avatar,
  Button,
  Card,
  Col,
  Input,
  List,
  message,
  Popover,
  Row,
  Space,
  Tag,
} from 'antd';
import { developerAppList, saveDeveloperApp } from '@/services/ant-design-pro/api';
import React, { useEffect, useRef, useState } from 'react';
import { history } from '@umijs/max';
import styles from '@/global.less';
import { ModalForm, PageContainer, ProFormText } from '@ant-design/pro-components';
import MoreOutlined from '@ant-design/icons/es/icons/MoreOutlined';

const msgBox = message;
const { Search } = Input;

const DeveloperApps = () => {
  const [selectId, setSelectId] = useState(-1);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [datas, setDatas] = useState([]);
  const [createModalOpen, handleModalOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const formRef = useRef();
  const [tableParams, setTableParams] = useState({
    pagination: {
      current: 1,
      pageSize: 10,
    },
  });

  const onSearch = async (value) => {
    const text = value ?? searchText;
    setSearchText(text);
    setLoading(true);
    try {
      const { data } = await developerAppList({
        text,
        current: tableParams.pagination.current,
        pageSize: tableParams.pagination.pageSize,
      });
      setTableParams({
        ...tableParams,
        pagination: {
          ...tableParams.pagination,
          total: data?.total,
        },
      });
      setDatas(data?.records || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (fields) => {
    const hide = message.loading('adding...');
    try {
      await saveDeveloperApp({ ...fields });
      hide();
      message.success('Added successfully');
      return true;
    } catch ({ message: errMsg, response }) {
      const msg = response?.data?.message || errMsg;
      msgBox.error(`Adding failed, ${msg}!`);
      hide();
      return false;
    }
  };

  const goToDetail = (item) => {
    history.push(
      `/products/product/detail?encoding=${item.encoding || ''}&accessAppid=${item.encoding || ''}&title=${encodeURIComponent(item.title || '')}&tab=platforms`,
    );
  };

  const content = (row) => (
    <div style={{ gap: 5 }}>
      <Button type="link" htmlType="button" className={`${styles['action-popover-button']}`}>
        <a href={`#/products/myapps?accessAppid=${row?.encoding || ''}`}>My Apps</a>
      </Button>
      <Button type="link" htmlType="button" className={`${styles['action-popover-button']}`}>
        <a href={`#/products/setting?encoding=${row?.encoding || ''}`}>App settings</a>
      </Button>
      <Button type="link" htmlType="button" className={`${styles['action-popover-button']}`}>
        <a href={`#/partnerMarketplace?accessAppid=${row?.encoding || ''}`}>Partner Marketplace</a>
      </Button>
    </div>
  );

  const handleOpenChange = (id, flag) => {
    setSelectId(id);
    setOpen(flag);
  };

  useEffect(() => {
    setTimeout(onSearch, 100);
  }, []);

  return (
    <PageContainer className={`${styles['page-container']} ${styles['list-page']}`}>
      <Row>
        <Col span={16}>
          <Space>
            <Search
              className={`${styles['search-input']}`}
              placeholder="Search for app name or app code"
              size="large"
              allowClear
              onSearch={onSearch}
            />
            <Button
              className={`${styles['add-btn']}`}
              type="primary"
              onClick={() => handleModalOpen(true)}
            >
              + ADD PRODUCT
            </Button>
          </Space>
        </Col>
      </Row>
      <Row>
        <Col span={24} className={`${styles['list-title']}`}>
          All Products
        </Col>
      </Row>
      <Row>
        <Col>
          <List
            loading={loading}
            grid={{
              gutter: 16,
              column: 2,
            }}
            pagination={{
              ...tableParams.pagination,
              onChange: (page, pageSize) => {
                setTableParams({
                  ...tableParams,
                  pagination: { ...tableParams.pagination, current: page, pageSize },
                });
                onSearch(searchText);
              },
            }}
            dataSource={datas}
            renderItem={(item) => (
              <List.Item bordered key={item.id} size="large" actions={[]}>
                <Card
                  style={{ width: 520, marginTop: 16, cursor: 'pointer' }}
                  onClick={() => goToDetail(item)}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar shape="square" className={styles.flagLogo} size={96}>
                        {item.title?.[0]}
                      </Avatar>
                    }
                    title={
                      <Space>
                        <h2 style={{ margin: 0 }}>{item.title}</h2>
                        <Tag color={item.enabled ? 'success' : 'default'}>
                          {item.enabled ? 'Enabled' : 'Disabled'}
                        </Tag>
                      </Space>
                    }
                    description={
                      <Row>
                        <Col span={23}>
                          <div>
                            <div>App Code: {item.encoding}</div>
                            <div>Secret Key: {item.secretKey}</div>
                          </div>
                        </Col>
                        <Col span={1} onClick={(e) => e.stopPropagation()}>
                          <Popover
                            placement="bottomRight"
                            destroyTooltipOnHide
                            trigger="click"
                            open={open && item?.id === selectId}
                            onOpenChange={(newOpen) => handleOpenChange(item?.id, newOpen)}
                            overlayStyle={{ borderRadius: '14px' }}
                            overlayClassName={`${styles['action-popover-content']}`}
                            color="#4090F7"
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
            )}
          />
        </Col>
      </Row>
      <ModalForm
        title="Product"
        width="400px"
        formRef={formRef}
        open={createModalOpen}
        onOpenChange={handleModalOpen}
        onFinish={async (value) => {
          const success = await handleSave(value);
          if (success) {
            handleModalOpen(false);
            onSearch(searchText);
          }
        }}
      >
        <ProFormText
          label="Product Name"
          placeholder="Please enter the Product Name"
          rules={[
            {
              required: true,
              message: 'Please enter the Product Name!',
            },
          ]}
          width="md"
          name="title"
        />
        <ProFormText
          label="Product Code"
          placeholder="Please enter the Product Code"
          rules={[
            {
              required: true,
              message: 'Please enter the Product Code!',
            },
          ]}
          width="md"
          name="encoding"
        />
      </ModalForm>
    </PageContainer>
  );
};

export default DeveloperApps;
