import {useRequest} from 'ahooks';
import styles from './index.less';
import classNames from 'classnames';
import {getUtmConfigUtmPartners} from '@/services/ant-design-pro/api';
import {Link} from '@umijs/max';
import {PageContainer} from '@ant-design/pro-components';
import useUrlState from '@ahooksjs/use-url-state';
const specificView = {GG:'/gg',AFFNET:'/AffNet'};



export default function Index() {
  let [params] = useUrlState({ accessAppid: undefined });
  let {data = []} = useRequest(getUtmConfigUtmPartners, {});

  return (
    <PageContainer className={styles.Page}>
      {data.map((item, index) => (
        <AdsCard data={item} className={styles.Card}
                 to={`/partnerMarketplace/Detail${specificView[item.code]?? ''}?utmSource=${item.code}${params.accessAppid ? `&accessAppid=${params.accessAppid}` : ''}`}/>
      ))}

    </PageContainer>
  );
}
const AdsCard = ({data, ...props}) => {
  return (
    <Link to={props.to} className={classNames(props.className)}>
      <div
        className={classNames(styles.dot, {
          [styles.Enabled]: data?.enable,
        })}
      ></div>
      <div className={styles.Content}>
        <div className={styles.LogoWrapper}>
          <img src={data?.logo} className={styles.Logo}/>
        </div>
        <div className={styles.Head}>
          <div className={styles.Title}>{data?.title}</div>
          <div className={styles.Subtitle}>{data?.code === 'AFFNET' ? 'Agency' : 'Ad network'}</div>
        </div>
      </div>
    </Link>
  );
};
