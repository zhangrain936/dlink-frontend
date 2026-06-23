'use strict';

import React, {Component, useState} from 'react';
import {Button, Col, Form, Input, Layout, message, Row, Space} from 'antd';
import { signUp } from '@/services/ant-design-pro/api';
import styles from '../style.less';
import { post } from '@/utils/request';
import { signUpUrl } from '@/config/WebConfig';
import {flushSync} from "react-dom";
import {  history,useIntl, useModel } from '@umijs/max';
const { Content } = Layout;
const { Item } = Form;
const SignUp =(props)=> {
  const [mode, setMode] = useState('use_email2');
  const { initialState, setInitialState } = useModel('@@initialState');
  const intl = useIntl();
  const onFinish=(props, values)=> {
    let reqData = { mode: 'use_email2', email2Mode: values };
    post(`${signUpUrl}`, reqData, (data) => {
      localStorage.setItem(
        'token',
        JSON.stringify({ email: values['email'], token: data }),
      );
      props.history.push('/');
    });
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
  const handleSubmit = async (values) => {
    try {
      // 登录
      let reqData = { mode: mode, email2Mode: values };

      const msg = await signUp(reqData);
      if (msg.success) {
        const defaultLoginSuccessMessage = intl.formatMessage({
          id: 'pages.login.success',
          defaultMessage: 'Sign Up Success！',
        });
        message.success(defaultLoginSuccessMessage);
        await fetchUserInfo(msg?.data);
        const urlParams = new URL(window.location.href).searchParams;
        history.push(urlParams.get('redirect') || '/');
        return;
      }

      message.error(msg.message);
    } catch (error) {
      // message.error('Sign Up Failure！');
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
                    {' '}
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
                </Row>
                <Row className={`${styles['right-box-welcome']}`}>
                  Registration
                </Row>
                <div className={`${styles['right-box-form']}`}>
                  <Form
                    layout={'vertical'}
                    // onFinish={(values) => {
                    //   this.onFinish(this.props, values);
                    // }}
                      onFinish={async (values)=>{
                        await handleSubmit(values);
                      }}
                  >
                    <Item
                      label="Enter your e-mail:"
                      className={`${styles['form-label']}`}
                      name="email"
                      rules={[
                        { required: true, message: 'Please enter Email!' },
                      ]}
                    >
                      <Input
                        placeholder="Please enter Email"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item
                      label="Create a password:"
                      className={`${styles['form-label']}`}
                      name="password"
                      rules={[
                        { required: true, message: 'Please enter Password!' },
                      ]}
                    >
                      <Input.Password
                        placeholder="Please enter Password"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item
                      label="Confirm the password:"
                      className={`${styles['form-label']}`}
                      name="rePassword"
                      dependencies={['password']}
                      rules={[
                        {
                          required: true,
                          message: 'Please enter Confirm Password!',
                        },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error(
                                'The new password that you entered do not match!',
                              ),
                            );
                          },
                        }),
                      ]}
                    >
                      <Input.Password
                        placeholder="Please enter Confirm Password"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item
                      label="Enter invite code:"
                      className={`${styles['form-label']}`}
                      name="inviteCode"
                      rules={[
                        {
                          required: true,
                          message: 'Please enter invite code!',
                        },
                      ]}
                    >
                      <Input
                        placeholder="Please enter invite code"
                        className={`${styles['form-input']}`}
                      />
                    </Item>
                    <Item>
                      <Button
                        type="primary"
                        htmlType="submit"
                        className={`${styles['form-button']} ${styles['form-button-sign-up']}`}
                      >
                        Sign up
                      </Button>
                    </Item>
                  </Form>
                </div>
                <div className={`${styles['right-box-login']}`}>
                  Have an account already?<a href={'#/user/login'}>Log in</a>
                </div>
              </div>
            </Row>
          </Col>
        </Row>
      </Content>
    );
}

export default SignUp;
