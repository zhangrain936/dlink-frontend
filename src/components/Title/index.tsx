import React from 'react';
import styles from './index.less';

export const FormGroup: React.FC = ({ title, children, ...props }: any) => {
  return (
    <div>
      <div className={styles.title} style={props.style}>{title}</div>
      <div className={styles.body}>{children}</div>
    </div>
  );
};

export const FormTitle: React.FC = ({ label, extra }: any) => {
  return (
    <div>
      <div className={styles.label}>{label}</div>
      <div className={styles.extra}>{extra}</div>
    </div>
  );
};

export const FormLabelR = ({ label, children }: any) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: '20px' }}>
      <div className={styles.title2}>{label}</div>
      <div className={styles.extra}>{children}</div>
    </div>
  );
};

export const FormLabelT = ({ label, children, ...props }: any) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', ...props.style }}>
      <div className={styles.title2}>{label}</div>
      <div className={styles.extra}>{children}</div>
    </div>
  );
};
