import {outLogin} from '@/services/ant-design-pro/api';
import {history, useModel} from '@umijs/max';
import {Button} from 'antd';
import {stringify} from 'querystring';
import styles from '../../style.less';
import React from "react";
import {flushSync} from "react-dom";

const loginPath = '/user/login';
const signUpPath = '/user/signup';
export const HeaderUser = (props) => {

  return (
    <Button type="link" htmlType="button">
      <div className={`${styles['header-user']}`}>
        {props?.currentUser?.email}
      </div>
    </Button>

  );
};


export const SignOut = () => {

  const {initialState, setInitialState} = useModel('@@initialState');

  const loginOut = async () => {
    await outLogin();
    flushSync(() => {
      setInitialState((s) => ({...s, currentUser: undefined}));
    });
    localStorage.removeItem('token');
    const {search, pathname} = window.location;
    const urlParams = new URL(window.location.href).searchParams;
    /** 此方法会跳转到 redirect 参数所在的位置 */
    const redirect = urlParams.get('redirect');
    // Note: There may be security issues, please note
    if (window.location.pathname !== signUpPath && window.location.pathname !== loginPath && !redirect) {
      history.replace({
        pathname: '/user/login',
        search: stringify({
          redirect: pathname + search,
        }),
      });
    }
  };

  return (
    <Button
      type="primary"
      onClick={loginOut}
      htmlType="submit"
      className={`${styles['log-out']}`}
    >
      Sign out
    </Button>
  );
};
