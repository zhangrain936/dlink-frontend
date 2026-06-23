import React, { useState } from 'react';
import styles from './index.less';
import classNames from 'classnames';
import { useUpdateEffect } from 'ahooks';

export default ({ onChange, form, data = [], ...props }) => {
  let [value, setValue] = useState(props.value);
  useUpdateEffect(() => onChange(value), [value]);
  return (
    <div className={styles.body}>
      {(data ?? []).map((item) => {
        return (
          <div
            className={classNames(styles.field, {
              [styles.selected]: item?.value === value,
            })}
            onClick={() => setValue(item?.value)}
          >
            <img className={styles.logo} src={item.img} alt={item.title} />
          </div>
        );
      })}
    </div>
  );
};
