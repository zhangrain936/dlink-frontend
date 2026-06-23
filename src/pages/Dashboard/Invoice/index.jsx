import React, {useEffect, useRef, useState} from 'react';
import {Button, Col, Flex, Row, Table} from 'antd';
import styles from '@/global.less';
import qs from 'querystring';
import {useReactToPrint} from 'react-to-print';
import {get} from '@/utils/request';
import {invoiceGetIdUrl} from '@/config/WebConfig';
import {getEnPeriod, getUrlParams} from '@/utils/utils';
import {history} from '@umijs/max';
import {PageContainer} from '@ant-design/pro-components';
import ToPdf from "./ToPdf";

const dataTmp = {
    startAt: '2025-01-01',
    service: 'Deep-Link Package',
    invoiceNo: 'FV 6/2/2021-0001',
    billTo: '',
    price: '0.7',
    currency: 'USD-US Dollar',
};

const Invoice = (props) => {
    const [tableData, setTableData] = useState();
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState({});
    const contentRef = useRef(null);
    const handlePrint = useReactToPrint({contentRef});
    const columns = [
        {
            title: 'DESCRIPTION',
            dataIndex: 'title',
            width: 150,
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
                        <br/>
                        {getEnPeriod(record.startAt)}
                    </div>
                );
            },
        },
        {
            title: 'MAU',
            dataIndex: 'totalMau',
            className: `${styles['td-no-border']}`,
            width: 40,
            render: (value) =>
                null == value ? '' : parseFloat(value).toLocaleString(),
        },
        {
            title: 'UNIT PRICE(Per 1,000 MAU)',
            dataIndex: 'unitPrice',
            width: 180,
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
            width: 80,
            className: `${styles['table-col-amount']} ${styles['td-no-border']}`,
            render: (value) => '$' + parseFloat(value || 0.00).toLocaleString(),
        },
    ];

    const fetchData = () => {
        let param = getUrlParams();
        if (null == param) {
            history.push('/');
            return;
        }
        setLoading(true);
        get(
            invoiceGetIdUrl +
            `?${qs.stringify(qs.parse(param, {ignoreQueryPrefix: true}))}`,
            (results) => {
                setLoading(false);
                setTableData(results);
                let data =  {invoiceInfo:Object.assign(dataTmp, results[0]), list:results};
                setData(data);
            },
        );
    };
    useEffect(fetchData, []);
    return (
        <PageContainer className={`${styles['page-container']}`}>
            <div style={{display: 'none'}}>
                <ToPdf innerRef={contentRef} dataParams={data}/>
            </div>
            {/* <Breadcrumb
                    style={{
                        margin: '16px 0',
                    }}
                >
                    <Breadcrumb.Item>Home</Breadcrumb.Item>
                    <Breadcrumb.Item>List</Breadcrumb.Item>
                    <Breadcrumb.Item>App</Breadcrumb.Item>
                </Breadcrumb>*/}
            <div className={`${styles['content-body']}`}>
                <Flex
                    className={`${styles['content-flex']}`}
                    justify={'space-between'}
                >
                    <div className={`${styles['content-title']}`}> </div>
                    <div className={`${styles['content-title']}`}>
                        <Button
                            onClick={handlePrint}
                            className={`${styles['content-right-download']}`}
                        >
                            Download PDF
                        </Button>
                    </div>
                </Flex>
                <div className={`${styles['content-descriptions']}`}>
                    <Row>
                        <Col
                            span={6}
                            className={`${styles['content-descriptions-title']}`}
                        >
                            Invoice number
                        </Col>
                        <Col
                            span={8}
                            className={`${styles['content-descriptions-value']}`}
                        >
                            {data?.invoiceInfo?.invoiceNo}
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
                            span={8}
                            className={`${styles['content-descriptions-value']}`}
                        >
                            {getEnPeriod(data?.invoiceInfo?.startAt)}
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
                            span={8}
                            className={`${styles['content-descriptions-value']}`}
                        >
                            {data?.invoiceInfo?.service}
                        </Col>
                    </Row>
                    <Row>
                        <Col
                            span={6}
                            className={`${styles['content-descriptions-title']}`}
                        >
                            Bill to
                        </Col>
                        <Col
                            span={8}
                            className={`${styles['content-descriptions-value']}`}
                        >
                            {data?.invoiceInfo?.billTo}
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
                            span={8}
                            className={`${styles['content-descriptions-value']}`}
                        >
                            {data?.invoiceInfo?.currency}-US Dollar
                        </Col>
                    </Row>
                </div>
            </div>
            <div className={`${styles['content-divider']}`}/>
            <div
                className={`${styles['content-body']} ${styles['content-body-table']}`}
            >
                <Table
                    frame={'void'}
                    rootClassName={`${styles['content-body-invoice-table']}`}
                    columns={columns}
                    rowClassName={(record, index) => {
                        return (
                          (index !== tableData.length-1? `${styles['even-row']} ` : '') +
                            `${styles['content-body-table-invoice']}`
                        );
                    }}
                    loading={loading}
                    rowKey={(record) => record.id}
                    dataSource={tableData}
                    borderColor={'#ffffff'}
                    bordered={false}
                    size={'large'}
                    pagination={false}
                />
            </div>
        </PageContainer>
    );
};
export default Invoice;
