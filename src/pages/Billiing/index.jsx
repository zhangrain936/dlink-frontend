import {BetaSchemaForm, PageContainer, ProTable} from '@ant-design/pro-components';
import styles from './index.less';
import classNames from 'classnames';
import {useRequest} from 'ahooks';
import {Button, Divider, Form, message} from 'antd';
import {CloseOutlined} from '@ant-design/icons';
import React, {useEffect, useState} from 'react';
import FormFieldCredit from '@/components/FormField_Credit';
import {
  billInfoSave,
  billRecordPage,
  countryRegionList,
  createPaymentMethods,
  defaultPaymentMethods,
  delPaymentMethods,
  getBillInfo,
  paymentMethodsPage
} from '@/services/ant-design-pro/api';
import {getPeriod} from '@/utils/utils';

export default () => {
  /* let {
     data = {},
     loading,
     refresh,
   } = useRequest(
     (args) => {
       return {
         email: 'XXXX@gmail.com',
         billAddress: 'XXXX,10/F,XXXXXXXXX, XXXXXX, XXXX',
         methods: [
           {
             id: 1,
             img: '/img/mastercard-svgrepo-com.png',
             title: '•••• •••• •••• 8888 08/28',
             isDefault: true,
           },
           {
             id: 1,
             img: '/img/mastercard-svgrepo-com.png',
             title: '•••• •••• •••• 8888 08/28',
             isDefault: false,
           },
         ],
         history: [{}],
       };
     },
     {
       loadingDelay: 1000,
     },
   );*/

  let {data = {}, loading, refresh,} = useRequest(getBillInfo);
  let billData = data;
  let [editForm] = Form.useForm();
  let paymentMethodsData = useRequest(() => paymentMethodsPage({pageSize: 10, current: 1}));
  let [paginationData, setPaginationData] = useState({
    pageSize: 10,
    current: 1
  });

  const queryListData = async (values) => {
    let {data} = await billRecordPage({...values});
    return {data: data?.records, ...data};
  };

  return (
    <PageContainer
      header={{title: ''}}
      loading={loading}
      className={`${styles['page-container']}`}
    >
      <div className={styles.hbody}>
        <div>
          <div className={styles.htitle}>Manage the details which appear on invoices</div>

          <div className={classNames(styles.hbox)}>
            <div className={classNames(styles.hlv)}>
              <div className={classNames(styles.hlabel)}>Account email:</div>
              <div className={classNames(styles.hvalue)}>{billData.email}</div>
            </div>
            <div className={classNames(styles.hlv)}>
              <div className={classNames(styles.hlabel)}>Billing address:</div>
              <div className={classNames(styles.hvalue)}>{billData.billAddress}</div>
            </div>

            <div>
              <EditBillingInfoModal form={editForm} initData={billData} onFinally={refresh}>
                <Button type={'primary'} size={'large'} onClick={() => {
                  editForm?.setFieldsValue(billData);
                }}>
                  Edit billing info
                </Button>
              </EditBillingInfoModal>
            </div>
          </div>
        </div>

        <div>
          <div className={styles.htitle}>Payment Methods</div>
          <div className={styles.hSubtitle}>
            Make sure your payment methods are up to date to avoid service interruptions in your
            workspaces.
          </div>
          <div className={styles.hpbox}>
            {(paymentMethodsData.data?.data?.records ?? []).map((item) => (
              <PaymentCard item={item} onFinally={paymentMethodsData?.refresh}/>
            ))}
          </div>
          <div>
            <EnterCreditCardDetails onFinally={paymentMethodsData?.refresh}>
              <Button type={'primary'} size={'large'}>
                + Add payment method
              </Button>
            </EnterCreditCardDetails>
          </div>
        </div>
        <Divider/>

        <div>
          <div className={styles.htitle}>Payment History</div>
          {data?.paymentHistory ? (
            <div className={styles.hSubtitle}>
              Learn about the difference between invoices in our Support Center
            </div>
          ) : (
            <div className={styles.hSubtitle}>
              See a list of your completed payments below，Please note that refunds are not recorded
              in your payment history on thispage. <br/>
              Learn more about <a href="#">our refund policy</a>，on our Knowledge Base.
            </div>
          )}
          {data?.paymentHistory ? (
            <>
              <div className={styles.hpbox}>
                <ProTable
                  headerTitle={false}
                  rowKey="id"
                  search={false}
                  toolBarRender={null}
                  request={queryListData}
                  toolbar={{settings: []}}
                  columns={columns}
                  pagination={{
                    pageSize: paginationData?.pageSize,
                    current: paginationData?.current,
                    onChange: (page, pageSize) => {
                      setPaginationData({current: page, pageSize: pageSize})
                    },
                  }}
                />
              </div>
            </>
          ) : (
            <></>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

let EditBillingInfoModal = ({form, initData, children, onFinally}) => {
  let $save = useRequest(billInfoSave, {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {
      message.success('Saved successfully');
    },
    onFinally: onFinally,
  });
  useEffect(() => {
    form.setFieldsValue(initData);
  }, []);
  return (
    <>
      <BetaSchemaForm
        title={'Edit billing info'}
        size={'large'}
        trigger={children}
        modalProps={{destroyOnClose: true}}
        loading={$save.loading}
        form={form}
        layoutType={'ModalForm'}
        onFinish={async (values) => {
          $save.run(values);
          return true;
        }}
        columns={[
          {
            title: 'id',
            dataIndex: 'id',
            width: 'md',
            formItemProps: {hidden: true}
          },
          {
            title: 'Company Name',
            dataIndex: 'companyName',
            width: 'md',
          },
          {
            valueType: 'group',
            columns: [
              {
                title: 'Address',
                dataIndex: 'streetAddress',
                width: 'md',
              },
              {
                title: 'Country and Region',
                dataIndex: 'country',
                valueType: 'select',
                width: 'md',
                fieldProps: {
                  debounceTime: 10,
                  showSearch: 'true',
                },
                request: async ({keyWords}) => {
                  let {data} = await countryRegionList({text: keyWords});
                  let list = [];
                  data?.forEach(d => {
                    list.push({value: d.name, label: d.name})
                  });
                  return list;
                }
              },
            ],
          },
          {
            valueType: 'group',
            columns: [
              {
                title: 'State',
                dataIndex: 'state',
                colProps: {
                  xs: 24,
                  md: 8,
                },
              },
              {
                title: 'City',
                dataIndex: 'city',
                colProps: {
                  xs: 24,
                  md: 8,
                },
              },
              {
                title: 'Zip',
                dataIndex: 'postalCode',
                colProps: {
                  xs: 24,
                  md: 8,
                },
              },
            ],
          },
        ]}
      />
    </>
  );
};
let EnterCreditCardDetails = ({children, onFinally}) => {
  let $save = useRequest(createPaymentMethods, {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {
      message.success('Saved Successfully');
    },
    onFinally: onFinally,
  });

  return (
    <>
      <BetaSchemaForm
        title={'Enter credit card details'}
        size={'large'}
        trigger={children}
        modalProps={{destroyOnClose: true}}
        loading={$save.loading}
        layoutType={'ModalForm'}
        onFinish={async (values) => {
          $save.run(values);
          return true;
        }}
        columns={[
          {
            valueType: 'group',
            columns: [
              {
                title: 'Card Number',
                dataIndex: 'cardNumber',
                width: 'md',
              },
              {
                dataIndex: 'cardType',
                width: 'md',
                formItemProps: {
                  style: {
                    marginBottom: 0,
                    marginTop: 30,
                  },
                },
                renderFormItem: (_) => (
                  <FormFieldCredit
                    data={[
                      {
                        value: 'visa',
                        label: 'visa',
                        img: '/img/visa-svgrepo-com.png',
                      },
                      {
                        value: 'amex',
                        label: 'amex',
                        img: '/img/amex-svgrepo-com.png',
                      },
                      {
                        value: 'mastercard',
                        label: 'mastercard',
                        img: '/img/mastercard-svgrepo-com.png',
                      },
                      {
                        value: 'unionpay',
                        label: 'unionpay',
                        img: '/img/unionpay-svgrepo-com.png',
                      },
                      {
                        value: 'jcb',
                        label: 'jcb',
                        img: '/img/jcb-svgrepo-com.png',
                      },
                    ]}
                  />
                ),
              },
            ],
          },
          {
            valueType: 'group',
            columns: [
              {
                title: 'Expiration Date',
                valueType: 'dateMonth',
                dataIndex: 'expDate',
                colProps: {
                  xs: 24,
                  md: 8,
                },
                fieldProps: {
                  placeholder: 'YY-MM',
                },
              },
              {
                title: 'Security Code',
                dataIndex: 'cvc',
                fieldProps: {
                  placeholder: 'CVC',
                },
              },
            ],
          },
        ]}
      />
    </>
  );
};

const PaymentCard = ({item, onFinally}) => {
  let $del = useRequest(delPaymentMethods, {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {
      message.success('Removed Successfully');
    },
    onFinally: onFinally,
  });
  let $default = useRequest(defaultPaymentMethods, {
    manual: true,
    onError: (err) => message.error(err.message),
    onSuccess: (data) => {
      message.success('Operation Successfully');
    },
    onFinally: onFinally,
  });
  return (
    <div className={classNames(styles.hbox, styles.paymentCard)}>
      <img className={styles.logo} src={`/img/${item.cardType}-svgrepo-com.png`} alt=""/>
      <div className={styles.title}>{item.cardNumber} {item.expYear}/{item.expMonth}</div>
      <div className={styles.ops}>
        {item.defaultStatus === '1' ? (
          <span className={styles.used}>Default</span>
        ) : (
          <>
            <Button type={'primary'} size={'large'} onClick={() => {
              $default.run(item?.id);
              return true;
            }}>
              Set Default
            </Button>
          </>
        )}
      </div>
      {item.defaultStatus === '0' ? (
        <Button type="primary" danger ghost size={'large'} onClick={() => {
          $del.run(item?.id);
          return true;
        }} icon={<CloseOutlined/>}/>) : (<></>)}
    </div>
  );
};

const columns = [
  {
    title: 'Invoice',
    dataIndex: 'invoicePdf',
    width: 150,
    hideInSearch: true,
    render: (value, record) => [
      <a target={'_blank'} href={value}> View Invoice </a>,
    ],
  },
  {
    title: 'Invoice No',
    dataIndex: 'invoiceNo',
    ellipsis: true,
    hideInSearch: true,
  },
  {
    title: 'Date',
    dataIndex: 'periodStart',
    ellipsis: true,
    hideInSearch: true,
    render: (value, record) => [
      getPeriod(record.periodStart * 1000, record.periodEnd * 1000)
    ],
  },

  {
    title: 'Description',
    dataIndex: 'description',
    ellipsis: true,
    hideInSearch: true,
  },
  {
    title: 'Amount',
    dataIndex: 'amountPaid',
    ellipsis: true,
    hideInSearch: true,
    render: (value, record) => (record?.currency?.toLowerCase() === 'usd' ? '$' : record.currency) + " " + parseFloat(record.amountPaid / 100 ?? 0.00).toLocaleString(),
  },
];
