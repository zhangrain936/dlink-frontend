
import {
  ModalForm,
  ProFormText,
PageContainer,

  ProTable,
} from '@ant-design/pro-components';
import {FormattedMessage} from '@umijs/max';
import {Alert, Button, Col, Divider, Form, message, Modal, Row, Statistic} from 'antd';
import React, {useEffect, useRef, useState} from 'react';
import {httpDnsPaging, httpDnsSave,delDomain,httpDnsNowMpv} from "../../services/ant-design-pro/api";
import DeleteOutlined from "@ant-design/icons/es/icons/DeleteOutlined";
import {useRequest} from "ahooks";
import CountUp from 'react-countup';
const msgBox = message;


const HttpDns = () => {

  const [createModalOpen, handleModalOpen] = useState(false);

  const actionRef = useRef();
  const formRef = useRef();
  const [currentRow, setCurrentRow] = useState();
  let [paginationData, setPaginationData] = useState({
    pageSize: 5,
    current: 1
  });
  const columns = [
    {
      title: 'Domain',
      dataIndex: 'domain',
      width: 150,
    },
    {
      title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating"/>,
      dataIndex: 'option',
      valueType: 'option',
      width: 130,
      render: (_, record) => [
        <a
          onClick={() => {
            Modal.confirm({
              title: 'Are you sure to delete this Config?',
              content: '',
              okText: 'Yes',
              onOk:  async () => {
                await delDomain(record.id);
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
    let data = await httpDnsPaging(values);
    return {data: data?.records, ...data};
  };
  const formatter = value => <CountUp end={value} separator="," />;
  let {data = {}} = useRequest(httpDnsNowMpv);
  return (
    <PageContainer>
     <br/>
        <Row gutter={16}>
          <Col span={12}>
            <Statistic title="Current Month Num" value={data?.mpv} formatter={formatter} />
          </Col>
          <Col span={12}>
            <Statistic title="Last Month Num" value={data?.lastMpv} precision={2} formatter={formatter} />
          </Col>
        </Row>
        <Divider size="small" />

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
            toolBarRender={() => [
              <Button type="primary" key="primary" onClick={() => {
                setCurrentRow({});
                handleModalOpen(true);
                // eventRuleForm.setFieldsValue({ruleType: 0, symbol: "=", attributionWindow: 7,windowUnit:'days'});
              }}>
                +&nbsp;New
              </Button>,
            ]}
          />
    </PageContainer>
  );
};
const SaveModal = ({ currentRow,  open, formRef, onOpenChange }) => {
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue(currentRow);
  }, [currentRow]);

  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Domain Config"
        width="500px"
        form={form}
        open={open}
        formRef={formRef}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await httpDnsSave(value);
          if (success) {
            onOpenChange(false);
          }
        }}
      >
        <ProFormText label="id" hidden={true} name="id"/>
        <ProFormText
          label="Domain"
          placeholder="Example: www.dlink.cloud、console.dlink.cloud"
          rules={[
            {
              required: true,
              message: 'Please enter the Domain!',
            },
          ]}
          name="domain"
        />
        <Alert
          message="Support Type"
          description="Example: www.dlink.cloud,console.dlink.cloud"
          type="info"
          showIcon
        />
      </ModalForm>
    </>
  );
};

export default HttpDns;
