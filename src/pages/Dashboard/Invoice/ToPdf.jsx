import React, { useEffect, useState } from 'react';
import { Col, Flex, Layout, Row, Table } from 'antd';
import styles from './toPdfStyle.less';
import qs from 'querystring';
import {getEnPeriod, getUrlParams} from '@/utils/utils';
import { get } from '@/utils/request';
import { invoiceGetIdUrl } from '@/config/WebConfig';
import {  history } from '@umijs/max';
const { Header, Content, Footer } = Layout;

const dataTmp = {
  startAt: '2025-01-01',
  title: 'Deep-Link Package',
  invoiceNumber: 'FV 6/2/2021-0001',
  price: '0.7',
  billTo: '',
  incLink: '244 MADISON AVENUE SUITE 1666\nNEW YORK, NY 10016\nUnited States\n+1 713-539-1206\nsale@dlink.cloud',
  billToLink: '',
  currency: 'USD',
};
const ToPdf = (props) => {
  const [tableData, setTableData] = useState();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({});
  let dataInfo = data;
  let tableDataInfo = tableData;
  if (props?.dataParams) {
    let results = props?.dataParams;

      dataInfo = Object.assign(dataTmp, results?.invoiceInfo);
    dataInfo.billToLink=dataInfo.billToLink||dataTmp.billToLink;
      tableDataInfo = results?.list;

  }

  const columns = [
    {
      title: 'DESCRIPTION',
      dataIndex: 'title',
      width: 200,
      className: `${styles['td-no-border']}`,
      render: (value, record) => {
        if (null == value) {
          return value;
        }
        if (value === 'Total'){
          return value;
        }
        return (
          <div className={`${styles['content-body-table-description']}`}>
            {value}
            <br />
            {getEnPeriod(record?.startAt)}
          </div>
        );
      },
    },
    {
      title: 'MAU',
      dataIndex: 'totalMau',
      className: `${styles['td-no-border']}`,
      width: 80,
      render: (value) =>
        null == value ? '' : parseFloat(value).toLocaleString(),
    },
    {
      title: 'UNIT PRICE(Per 1,000 MAU)',
      dataIndex: 'unitPrice',
      width: 200,
      className: `${styles['td-no-border']}`,
      render: (value, record, index) => {
        if ( /^[0-9]+(\.[0-9]+)?$/.test(value)) {
          return  '$' + value;
        }
        return (
          <div className={`${styles['content-descriptions-title']}`}>
            {value}
          </div>
        );
      },
    },
    {
      title: 'Amount',
      dataIndex: 'totalAmt',
      width: 100,
      className: `${styles['table-col-amount']} ${styles['td-no-border']}`,
      render: (value, record, index) => {
        return (
          '$' +
          parseFloat(value || 0.00).toLocaleString() +
          (index === tableDataInfo.length -1 ? ' USD' : '')
        );
      },
    },
  ];
  const handleData = (results) => {
    if (null == results) {
      return;
    }
    setLoading(false);
      dataInfo = Object.assign(dataTmp, results[0]);
      dataInfo.billToLink=dataInfo.billToLink||dataTmp.billToLink;
    setData(dataInfo);
    setTableData(results);

  };

  const fetchData = () => {
    setLoading(true);

    if (props?.dataParams) {
      handleData(props?.dataParams);
      return;
    }
    let param = getUrlParams();
    if (null == param) {
      history.push('/');
      return;
    }
    get(
      invoiceGetIdUrl +
        `?${qs.stringify(qs.parse(param, { ignoreQueryPrefix: true }))}`,
      (data) => {
        handleData(data);
      },
    );
  };
  useEffect(fetchData, []);
  return (
    <Layout className={`${styles['layout']}`} ref={props.innerRef}>
      <Header className={`${styles['header']}`}>
        <Flex className={`${styles['header-flex']}`} justify={'space-between'}>
          <div className={`${styles['header-title']}`}>Invoice</div>
          <div className="logo">
            <Row className={`${styles['logo']} ${styles['logo-right']}`}>
              <Col span={4} />
              <Col span={5}>
                <img
                  className={`${styles['logo-img1']}`}
                  src={'img/login_logo.png'}
                />
              </Col>
              <Col span={1} />
              <Col span={5}>
                <img
                  className={`${styles['logo-img2']}`}
                  src={'img/login_txt.png'}
                />
              </Col>
            </Row>
          </div>
        </Flex>
      </Header>
      <Content>
        <div className={`${styles['content-body']}`}>
          <div className={`${styles['content-descriptions']}`}>
            <Row>
              <Col
                span={6}
                className={`${styles['content-descriptions-title']}`}
              >
                Invoice number
              </Col>
              <Col
                span={18}
                className={`${styles['content-descriptions-value']}`}
              >
                {dataInfo?.invoiceNo}
              </Col>
            </Row>
            <Row>
              <Col
                span={6}
                className={`${styles['content-descriptions-title']}`}
              >
                Invoice period
              </Col>
              <Col
                span={18}
                className={`${styles['content-descriptions-value']}`}
              >
                {getEnPeriod(dataInfo?.startAt)}
              </Col>
            </Row>
            <Row>
              <Col
                span={6}
                className={`${styles['content-descriptions-title']}`}
              >
                Service
              </Col>
              <Col
                span={18}
                className={`${styles['content-descriptions-value']}`}
              >
                {dataInfo?.title}
              </Col>
            </Row>
            <Row>
              <Col
                span={6}
                className={`${styles['content-descriptions-title']}`}
              >
                Currency
              </Col>
              <Col
                span={18}
                className={`${styles['content-descriptions-value']}`}
              >
                {dataInfo?.currency}-US Dollar
              </Col>
            </Row>
          </div>
          <div className={`${styles['content-company-descriptions']}`}>
            <Row>
              <Col
                span={9}
                className={`${styles['content-company-descriptions-title']}`}
              >
                DLINK INC.
              </Col>
              <Col
                span={15}
                className={`${styles['content-company-descriptions-title']}`}
              >
                Bill to
              </Col>
            </Row>
            <Row>
              <Col
                span={9}
                className={`${styles['content-company-descriptions-value']}`}
              >
                {dataInfo?.incLink}
              </Col>
              <Col
                span={15}
                className={`${styles['content-company-descriptions-value']}`}
              >
                {dataInfo?.billToLink}
              </Col>
            </Row>
          </div>
        </div>
        <div className={`${styles['content-divider']}`} />
        <div
          className={`${styles['content-body']} ${styles['content-body-table']}`}
        >
          <Table
            frame={'void'}
            columns={columns}
            rowClassName={(record, index) => {
              return (
                (index !== tableDataInfo.length-1 ? `${styles['even-row']} ` : '') +
                `${styles['content-body-table-invoice']}`
              );
            }}
            loading={loading}
            rowKey={(record) => record.id}
            dataSource={tableDataInfo}
            borderColor={'#ffffff'}
            bordered={false}
            size={'middle'}
            pagination={false}
          />
        </div>
      </Content>
    </Layout>
  );
};
export default ToPdf;
