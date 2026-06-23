import React, { useEffect, useRef, useState } from 'react';
import {
    Button,
    Col,
    Layout,
    Popover,
    Row,
    Table,
    Tag,
} from 'antd';
import styles from '@/global.less';
import MoreOutlined from '@ant-design/icons/es/icons/MoreOutlined';
import ToPdf from './Invoice/ToPdf';
import { useReactToPrint } from 'react-to-print';
import { post,get } from '@/utils/request';
import {PageContainer} from '@ant-design/pro-components';
import {
    getEnMonthDay,
    getEnPeriod,
    getEnYearMonthDay,
    getNextMonth,
} from '@/utils/utils';
import { invoiceNowUrl, invoicePagingUrl,loginOutUrl,invoiceGetIdUrl } from '@/config/WebConfig';
import qs from "querystring";

const Dashboard = (props) => {
    const [data, setData] = useState();
    const [loading, setLoading] = useState(false);
    const [dataParams, setDataParams] = useState({});
    const [pdfData, setPdfData] = useState({});
    const [nowData, setNowData] = useState({});
    const [tableParams, setTableParams] = useState({
        pagination: {
            current: 1,
            pageSize: 10,
        },
    });
    const getRandomuserParams = (params) => ({
        size: params.pagination?.pageSize,
        page: params.pagination?.current,
        ...params,
    });
    const contentRef = useRef(null);
    // const handlePrint =  useReactToPrint({contentRef});
    const handlePrint = useReactToPrint({ contentRef });

    const content = (id) => {
        return (
            <div>
                <p>
                    <Button
                        type="link"
                        htmlType="button"
                        onClick={handlePrint}
                        className={`${styles['action-popover-button']}`}
                    >
                        <div>Download</div>
                    </Button>
                </p>
                <p>
                    <Button
                        type="link"
                        htmlType="button"
                        className={`${styles['action-popover-button']}`}
                    >
                        <a target={'_blank'} href={`#/invoice?id=${id}`}>
                            Detail
                        </a>
                    </Button>
                </p>
            </div>
        );
    };
    const [open, setOpen] = useState(false);

    const handleOpenChange = (record, newOpen) => {
          setDataParams(record);
      get(
        invoiceGetIdUrl +
        `?id=${record?.id}`,
        (results) => {
          let data =  {invoiceInfo:record, list:results};
          setPdfData(data);
        setOpen(newOpen);
        })
    };

    const columns = [
        {
            title: 'Period',
            dataIndex: 'startAt',
            width: 160,
            render: (value, record) => {
                let enPeriod = getEnPeriod(value);
                return (
                    <a target={'_blank'} href={`#/invoice?id=${record?.id}`}>
                        {enPeriod}
                    </a>
                );
            },
        },
        {
            title: 'Status',
            dataIndex: 'statusName',
            width: 30,
            render: (value, record) => {
                let color = '#4090F7';
                if (value === 'Paid'|| value === 'Exempt' ) {
                    color = '#3DD585';
                }
                return (
                    <Tag
                        color={color}
                        key={value}
                        className={`${styles['table-value-tag']}`}
                    >
                        {value}
                    </Tag>
                );
            },
        },
        {
            title: 'Service',
            dataIndex: 'title',
            width: 120,
        },
        {
            title: 'Amount',
            dataIndex: 'totalAmt',
            width: 100,
            render: (value) => '$' + parseFloat(value || 0.00).toLocaleString(),
        },
        {
            title: '',
            dataIndex: 'id',
            fixed: 'right',
            width: 10,
            render: (value, record) => {
                return (
                    <Popover
                        placement="bottomRight"
                        destroyTooltipOnHide={true}
                        ref={this}
                        trigger="click"
                        open={dataParams?.id === value && open}
                        onOpenChange={(newOpen) => handleOpenChange(record, newOpen)}
                        overlayStyle={{ borderRadius: '14px' }}
                        overlayClassName={`${styles['action-popover-content']}`}
                        color={`#4090F7`}
                        content={content(value)}
                    >
                        <MoreOutlined />
                    </Popover>
                );
            },
        },
    ];
    const fetchData = () => {
        setLoading(true);

        post(
            `${invoicePagingUrl}`,
            getRandomuserParams(tableParams),
            ({ records, total }) => {
                setData(records);
                setLoading(false);
                setTableParams({
                    ...tableParams,
                    pagination: {
                        ...tableParams.pagination,
                        total: total,
                    },
                });
            },
        );
    };
    const nowActiveData = () => {
        post(`${invoiceNowUrl}`, {}, (data) => {
            setNowData(data);
        });
    };
    useEffect(nowActiveData, []);
    useEffect(fetchData, [
        tableParams.pagination?.current,
        tableParams.pagination?.pageSize,
        tableParams?.sortOrder,
        tableParams?.sortField,
        JSON.stringify(tableParams.filters),
    ]);
    const handleTableChange = (pagination, filters, sorter) => {
        setTableParams({
            pagination,
            filters,
            sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
            sortField: Array.isArray(sorter) ? undefined : sorter.field,
        });

        // `dataSource` is useless since `pageSize` changed
        if (pagination.pageSize !== tableParams.pagination?.pageSize) {
            setData([]);
        }
    };

    return (
        <PageContainer className={`${styles['page-container']}`}>
        <div>
            <div style={{ display: 'none' }}>
                <ToPdf innerRef={contentRef} dataParams={pdfData} />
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

                <Row className={`${styles['content-overview']}`}>
                    <Col span={24}>
                        <Row>
                            <Col span={3}>
                                <div className={`${styles['content-overview-title']}`}>
                                    Status
                                </div>
                            </Col>
                            <Col span={8}>
                                <div className={`${styles['content-overview-title']}`}>
                                    Plan
                                </div>
                            </Col>
                            <Col span={7}>
                                <div className={`${styles['content-overview-title']}`}>
                                    MAU<span style={{fontSize:'0.8rem'}}>(From {getEnMonthDay(nowData?.startAt)} Until now)</span>
                                </div>
                            </Col>
                            <Col span={6}>
                                <div className={`${styles['content-overview-title']}`}>
                                    Next payment on
                                </div>
                            </Col>
                        </Row>
                        <Row className={`${styles['content-overview-data']}`}>
                            <Col span={3}>
                                <div className={`${styles['content-overview-value']}`}>
                                    Active
                                </div>
                            </Col>
                            <Col span={8}>
                                <div className={`${styles['content-overview-value']}`}>
                                    {nowData?.title}
                                </div>
                            </Col>
                            <Col span={7}>
                                <div className={`${styles['content-overview-value']}`}>
                                    {parseFloat(nowData?.totalMau || 0).toLocaleString()}
                                </div>
                            </Col>
                            <Col span={6}>
                                <div className={`${styles['content-overview-value']}`}>
                                    {getEnYearMonthDay(getNextMonth(nowData?.startAt))}
                                </div>
                            </Col>
                        </Row>
                    </Col>
                </Row>
                <Row>
                    <Col span={20}>
                        <div className={`${styles['content-title']}`}>Invoices</div>
                    </Col>
                </Row>
                <Row>
                    <Col span={20}>
                        <div className={`${styles['content-table-explain']}`}>
                            View invoices for all past and current charges to your
                            account.
                        </div>
                    </Col>
                </Row>
            </div>
            <div className={`${styles['content-divider']}`} />
            <div
                className={`${styles['content-body']} ${styles['content-body-table']} `}
            >
                <Table
                    frame={'void'}
                    columns={columns}
                    rowClassName={(record, index) => {
                        return index % 2 === 0 ? `${styles['even-row']}` : '';
                    }}
                    rowKey={(record) => record.id}
                    dataSource={data}
                    pagination={tableParams.pagination}
                    loading={loading}
                    // onChange={handleTableChange}
                    borderColor={'#ffffff'}
                    bordered={false}
                    size={'large'}
                    /*       scroll={{
                                             y: 800,
                                         }}*/
                />
            </div>
        </div>
        </PageContainer>
    );
};
export default Dashboard;
