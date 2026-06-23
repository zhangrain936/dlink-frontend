import { outLogin } from '@/services/ant-design-pro/api';
import { LogoutOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import { history, useModel } from '@umijs/max';
import {Button, Form, message, Space, Spin} from 'antd';
import { createStyles } from 'antd-style';
import { stringify } from 'querystring';
import type { MenuInfo } from 'rc-menu/lib/interface';
import React, {useCallback, useEffect, useState} from 'react';
import { flushSync } from 'react-dom';
import HeaderDropdown from '../HeaderDropdown';
import {DownOutlined, UpOutlined} from "@ant-design/icons/lib/icons";
import {  updatePass} from '@/services/ant-design-pro/api';
import {  ModalForm,  ProFormText} from '@ant-design/pro-components';
const msgBox = message;

export type GlobalHeaderRightProps = {
  menu?: boolean;
  children?: React.ReactNode;
};
const useStyles = createStyles(({ token }) => {
  return {
    action: {
      display: 'flex',
      height: '48px',
      marginLeft: 'auto',
      overflow: 'hidden',
      alignItems: 'center',
      padding: '0 8px',
      cursor: 'pointer',
      borderRadius: token.borderRadius,
      '&:hover': {
        backgroundColor: token.colorBgTextHover,
      },
    },
    headerUser: {
      fontSize: '1.1rem'
    },
  };
});
export const AvatarName = ({open}) => {
  const { styles } = useStyles();
  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState || {};
  return <span className="action"><span  className={styles.headerUser}>{currentUser?.email}</span> <UserOutlined />{open? <UpOutlined />:<DownOutlined />}</span>;
};
const handleChangePassword= async (fields) => {
  const hide = msgBox.loading('Change password...');
  try {
    let result = await updatePass({...fields});
    hide();
    msgBox.success('Change password successfully');
    return true;
  } catch ({message, response}) {
    hide();
    return false;
  }
};
const ChangePasswordModal = ({ open, onOpenChange }) => {
  const [form] = Form.useForm();
  return (
    <>
      <ModalForm
        modalProps={{forceRender: true, destroyOnClose: true}}
        title="Change Password"
        width="400px"
        form={form}
        open={open}
        submitter={{
          searchConfig: {
            submitText: 'Save Changes',
            resetText: 'Cancel',
          },
        }}
        onOpenChange={onOpenChange}
        onFinish={async (value) => {
          const success = await handleChangePassword(value);
          if (success) {
            onOpenChange(false);
          }
        }}
      >
        <ProFormText.Password
          label={'Current Password'}
          name="password"
          placeholder="Please enter the Current password"
          rules={[{required: true, message: 'Please select your Current password.'}]}
        />
        <ProFormText.Password
          label="New Password"
          name="newPassword"
          placeholder="Please enter the New password"
          // rules={[{required: true, message: 'Please select your New password!'},{pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/, min:8, message: 'Use 8 or more characters with a mix of letters, numbers and symbols.'}]}
          rules={[{required: true, message: 'Please select your New password.'},{pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/, min:8, message: 'Use 8 or more characters with a mix of letters and numbers.'}]}

        />
        <br/>
      </ModalForm>
    </>
  );
};

export const AvatarDropdown: React.FC<GlobalHeaderRightProps> = ({ menu, children ,onOpenChange}) => {

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);


  /**
   * 退出登录，并且将当前的 url 保存
   */
  const loginOut = async () => {
    await outLogin();
    flushSync(() => {
      setInitialState((s) => ({...s, currentUser: undefined}));
    });
    localStorage.removeItem('token');
    const { search, pathname } = window.location;
    const urlParams = new URL(window.location.href).searchParams;
    /** 此方法会跳转到 redirect 参数所在的位置 */
    const redirect = urlParams.get('redirect');
    // Note: There may be security issues, please note
    if (window.location.pathname !== '/user/login2' && window.location.pathname !== '/user/login' && !redirect) {
      history.replace({
        pathname: '/user/login',
        search: stringify({
          redirect: pathname + search,
        }),
      });
    }
  };
  const { styles } = useStyles();

  const { initialState, setInitialState } = useModel('@@initialState');

  const onMenuClick = useCallback(
    (event: MenuInfo) => {
      const { key } = event;
      if (key === 'logout') {
        flushSync(() => {
          setInitialState((s) => ({ ...s, currentUser: undefined }));
        });
        loginOut();
        return;
      }
      if (key === 'changePassword') {
        setPasswordModalOpen(true);
        return;
      }
      if (key === 'licenses') {
        history.push('/kafkaBridge');
        return;
      }
      if (key === 'billing') {
        history.push('/Billiing');
        return;
      }


      history.push(`/account/${key}`);
    },
    [setInitialState],
  );

  const loading = (
    <span className={styles.action}>
      <Spin
        size="small"
        style={{
          marginLeft: 8,
          marginRight: 8,
        }}
      />
    </span>
  );

  if (!initialState) {
    return loading;
  }

  const { currentUser } = initialState;

  if (!currentUser || !currentUser.email) {
    return loading;
  }

  const menuItems = [
/*    ...(menu
      ? [
          {
            key: 'center',
            icon: <UserOutlined />,
            label: '个人中心',
          },
          {
            key: 'settings',
            icon: <SettingOutlined />,
            label: '个人设置',
          },
          {
            type: 'divider' as const,
          },
        ]
      : []),*/
    {
      key: 'licenses',
      icon:'' ,
      label: 'Manage Licenses',
    },
    {
      key: 'billing',
      icon:'' ,
      label: 'Billing',
    },
    {
      key: 'changePassword',
      icon:'' ,
      label: 'Change Password',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sign Out',
      danger: true,
    },
  ];

  return (
      <div>
        <HeaderDropdown onOpenChange={onOpenChange}
           menu={{
             selectedKeys: [],
             onClick: onMenuClick,
             items: menuItems,
           }}
         >
           {children}
         </HeaderDropdown>
        <ChangePasswordModal
          open={passwordModalOpen}
          onOpenChange={(v) => {
            setPasswordModalOpen(v);
          }}
        />
      </div>
  );
};
