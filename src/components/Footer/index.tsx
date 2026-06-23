import { GithubOutlined } from '@ant-design/icons';
import { DefaultFooter } from '@ant-design/pro-components';
import React from 'react';

const Footer: React.FC = () => {
  return (
    <DefaultFooter
      style={{
        background: 'none',
      }}
      links={[
        {
          key: '©2022 Created by DLink',
          title: '©2022 Created by DLink',
          href: 'https://dlink.cloud',
          blankTarget: true,
        },
      ]}
    />
  );
};

export default Footer;
