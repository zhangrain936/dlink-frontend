import styles from './index.less';
import { Button } from 'antd';
import classNames from 'classnames';
export default ({image = "/img/license-svgrepo-com2.png",
                  title = "License", subtitle = "For Server",
                  color = "#4067F7", price = "500", linkUrl,btnClick, ...props})=>{
  return (<div className={classNames(styles.card, props.className)}>
    <div className={styles.bg} style={{backgroundColor: color}}>
      <div className={styles.head}>
        <div className={styles.image}>
          <img src={image} alt={title} />
        </div>
        <div className={styles.info}>
          <div className={styles.tinfo}>{title}</div>
          <div className={styles.stinfo}>{subtitle}</div>
        </div>
      </div>
    </div>
    <div className={styles.panel}>
      <div className={styles.price}>
        <div className={styles.flag}>$</div>
        <div className={styles.amt}>{price}</div>
        <div className={styles.unit}> / month</div>
      </div>
      <Button size={'large'} block variant="solid" href={linkUrl} onClick={(e)=>btnClick(e,props)} className={styles.subbtn} style={{'--btncolor': color}}>Subscribe</Button>
    </div>
  </div>)
}
