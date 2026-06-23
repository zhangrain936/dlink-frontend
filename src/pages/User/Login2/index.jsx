'use strict';

import React, {useState} from 'react';
import { Button, Col, Form, Input, Layout, message, Row, Space } from 'antd';
import styles from '../style.less';
import { hostName, loginUrl } from '@/config/WebConfig';
import { post } from '@/utils/request';
import { login } from '@/services/ant-design-pro/api';
import {flushSync} from "react-dom";
const { Content } = Layout;
const { Item } = Form;
import {  history, useIntl, useModel } from '@umijs/max';
const Login =(props)=> {
  const { initialState, setInitialState } = useModel('@@initialState');
  const intl = useIntl();
  const openMessage=(msg) =>{
    message.open({
      type: 'error',
      content: msg,
    });
  };
const  onFinish= async (props, values) =>{
  await post(`${loginUrl}`, values, (data) => {
      localStorage.setItem(
        'token',
        JSON.stringify({ email: values['username'], ...data }),
      );
      // setInitialState((s) => ({
      //   ...s,
      //   currentUser: { email: values['username'], ...data },
      // }));

      props.history.push('/');
    });
  await fetchUserInfo();

  };
  const fetchUserInfo = async (token) => {
    localStorage.setItem('token', token);
    const userInfo = await initialState?.fetchUserInfo?.();
    if (userInfo) {
      flushSync(() => {
        setInitialState((s) => ({
          ...s,
          currentUser: userInfo,
        }));
      });
    }
  };
  const [mode, setMode] = useState('email');
  const handleSubmit = async (values) => {
    try {
      // 登录
      const msg = await login({ ...values, mode });
      if (msg.success) {
        const defaultLoginSuccessMessage = intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: 'login success！',
        });
        message.success(defaultLoginSuccessMessage);
        await fetchUserInfo(msg?.data?.token);
        const urlParams = new URL(window.location.href).searchParams;
        history.push(urlParams.get('redirect') || '/');
        return;
      }
      // console.log(msg);

    } catch (error) {
    /*  const defaultLoginFailureMessage = intl.formatMessage({
        id: 'pages.login.failure',
        defaultMessage: 'login failure',
      });
      // console.log(error);
      message.error(defaultLoginFailureMessage);*/
    }
  };

    return (
      <Content className={`${styles['page']}`}>
        <Row>
          <Col span={14} className={`${styles['left']}`}>
            <div className={`${styles['left-box']}`}>
              <div className={`${styles['left-box-text']}`}>
                <div className={`${styles['left-box-text1']}`}>
                  The Most
                  <br />
                  Cost-Effective
                </div>
                <div className={`${styles['left-box-text2']}`}>
                  Unified Attribution SDK
                </div>
              </div>
            </div>
          </Col>
          <Col span={9}>
            <Row className={`${styles['right-box']}`}>
              <div className={`${styles['right-box-container']}`}>
                <Row className={`${styles['right-box-logo']}`}>
                  <Col span={3}>
                    <img
                      className={`${styles['right-box-logo-img1']}`}
                      src={'/img/login_logo.png'}
                    />
                  </Col>
                  <Col span={2}></Col>
                  <Col span={3}>
                    <img
                      className={`${styles['right-box-logo-img2']}`}
                      src={'/img/login_txt.png'}
                    />
                  </Col>
                  {/*          <Col span={3} className={`${styles['right-box-logo-text']}`}>
                                        Dlink
                                    </Col>*/}
                </Row>
                <Row className={`${styles['right-box-welcome']}`}>
                  Welcome to Console
                </Row>
                <div className={`${styles['right-box-form']}`}>
                  <Form
                    layout={'vertical'}
                    // onFinish={(values) => {
                    //   onFinish(props, values);
                    // }}
                    onFinish={async (values) => {
                      await handleSubmit(values);
                    }}
                  >
                    <Item
                      label="Email:"
                      name={'username'}
                      className={`${styles['form-label']}`}
                      rules={[
                        {
                          type: 'email',
                          message: 'The input is not valid E-mail!',
                        },
                        {
                          required: true,
                          message: 'Please input your E-mail!',
                        },
                      ]}
                    >
                      <Input
                        placeholder="Please enter Email"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item
                      label="Password:"
                      name={'password'}
                      className={`${styles['form-label']}`}
                      rules={[
                        {
                          required: true,
                          message: 'Please input your password!',
                        },
                      ]}
                    >
                      <Input.Password
                        placeholder="Please enter Password"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item>
                      <Space>
                        <Button
                          type="primary"
                          htmlType="submit"
                          className={`${styles['form-button']}`}
                        >
                          Log in
                        </Button>
                        <Button type="link" htmlType="button">
                          <a
                            className={`${styles['form-forgot-password']}`}
                            href={'#/user/signup'}
                          >
                            {' '}
                            Create an account?
                          </a>
                        </Button>
                      </Space>
                    </Item>
                  </Form>
                </div>
              </div>
            </Row>
          </Col>
        </Row>
      </Content>
    );
}

export default Login;
