import {Avatar, Button, Card, Col, Input, List, message, Popover, Row, Space} from 'antd';
import { productList, saveProduct} from '@/services/ant-design-pro/api';
import React, {useEffect, useRef, useState} from 'react';
import styles from '@/global.less';
import {ActionType, ModalForm, PageContainer, ProFormSelect, ProFormText,} from '@ant-design/pro-components';
import MoreOutlined from "@ant-design/icons/es/icons/MoreOutlined";
import AndroidFilled from "@ant-design/icons/es/icons/AndroidFilled";
import AppleFilled from "@ant-design/icons/es/icons/AppleFilled";
import UserOutlined from "@ant-design/icons/es/icons/UserOutlined";
const msgBox = message;
const {Search} = Input;

const Apps = () => {
    const [selectId, setSelectId] = useState(-1);
    const [open, setOpen] = useState(false);

    const [loading, setLoading] = React.useState(false);
    const [datas, setDatas] = React.useState([]);
    const [createModalOpen, handleModalOpen] = useState(false);
    const formRef = useRef();
    const actionRef = useRef();
    const [tableParams, setTableParams] = useState({
      pagination: {
        current: 1,
        pageSize: 10,
      },
    });
    const onSearch = async (value) => {
      setLoading(true);
      let {data} = await productList({text: value, ...tableParams});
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

    /**
     * @en-US Add node
     * @zh-CN 添加节点
     * @param fields
     */
    const handleSave = async (fields) => {

      const hide = message.loading('adding...');
      try {
        await saveProduct({...fields});
        hide();
        message.success('Added successfully');
        return true;
      } catch ({message,response}) {
        let msg = response?.data?.message||message;
        msgBox.error(`Adding failed, ${msg}!`);
        hide();
        return false;
      }
    };

    const content = (row) => {
      console.log(row)
      return (
        <div>
          <p>
            <Button type="link" htmlType="button" className={`${styles['action-popover-button']}`}>
              <a target={'_blank'} href={`#/settings/global?id=${row?.id}`}>
                Product settings
              </a>
            </Button>
          </p>
        </div>
      );
    };
    const handleOpenChange = (id, flag) => {
      setSelectId(id);
      setOpen(flag);
    };
    useEffect(() => {
      setTimeout(onSearch, 100)
    }, []);
    return (<PageContainer className={`${styles['page-container']} ${styles['list-page']}`}>
      <Row>
        <Col span={16}>
          <Space>
            <Search className={`${styles['search-input']}`} placeholder="Search for product name or product Code"
                    size="large" allowClear onSearch={onSearch}/>
            <Button className={`${styles['add-btn']}`} type="primary" onClick={()=>handleModalOpen(true)}>+ ADD APPS</Button>
          </Space>
        </Col>
      </Row>
      <Row>
        <Col span={24} className={`${styles['list-title']}`}>
          All apps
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
            actionRef={actionRef}
            renderItem={(item) => (
              <List.Item
                // bordered={true}
                key={item.id}
                size={'large'}
                actions={[]}
              >
                <Card style={{width: 520, marginTop: 16}}>
                  <List.Item.Meta
                    avatar={<Avatar shape="square" size={96} src={item.logo}>LOGO</Avatar>}
                    title={<h2>{item.title}</h2>}
                    description={
                      <Row>
                        <Col span={23}>
                          <Row>
                            <Col span={24}>
                              Product Code: {item.encoding}
                            </Col>
                            <Col span={24}>
                              Dev Token: {item.secretKey}
                            </Col>
                          </Row>
                          <Row>
                            <Col span={24}>
                                { item?.appPlatforms?.split(",").map(platform => (
                                  platform === 'android' ? (
                                    <Avatar
                                      size="small"
                                      icon={<AndroidFilled />}
                                      style={{ backgroundColor: '#1890ff' }}
                                    />
                                  ) : (
                                    <Avatar
                                      size="small"
                                      icon={<AppleFilled />}
                                      style={{ backgroundColor: '#52c41a' }}
                                    >
                                      iOS
                                    </Avatar>
                                  )
                                ))}
                            </Col>

                          </Row>
                        </Col>
                        <Col span={1}><Popover
                          placement="bottomRight"
                          destroyTooltipOnHide={true}
                          ref={this}
                          trigger="click"
                          open={open && item?.id === selectId}
                          onOpenChange={(newOpen) => handleOpenChange(item?.id, newOpen)}
                          overlayStyle={{borderRadius: '14px'}}
                          overlayClassName={`${styles['action-popover-content']}`}
                          color={`#4090F7`}
                          content={content(item)}
                        >
                          <MoreOutlined/>
                        </Popover></Col>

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
        title='Ads Config'
        width="400px"
        formRef={formRef}
        open={createModalOpen}
        onOpenChange={handleModalOpen}
        onValuesChange={(changeValues) => console.log(changeValues)}
        onFinish={async (value) => {
          const success = await handleSave(value);
          if (success) {
            handleModalOpen(false);
            onSearch(null)
          }
        }}
      >
        <ProFormText
          name="id"
          hidden={true }
        />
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
    </PageContainer>);
  }
;

export default Apps;
