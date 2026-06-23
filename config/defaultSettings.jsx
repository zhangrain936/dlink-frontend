/**
 * @name
 */
const Settings = {
    navTheme: 'light',
    // 拂晓蓝
    // colorPrimary: '#d9d9d9',
    layout: 'mix',
    contentWidth: 'Fluid',
    fixedHeader: false,
    fixSiderbar: true,
    colorWeak: false,
    title: 'Dlink',
    pwa: true,
    logo: "/img/login_logo.png",
    iconfontUrl: '',
    siderWidth: '280px',

    // contentStyle: {background: '#FFF'},
    token: {
        header: {
            heightLayoutHeader: 80
        },
        layout: {
            bgLayout: '#FFFFFF'
        },
        sider: {
            colorMenuBackground: '#4090F7',
            colorTextMenu: '#FFFFFF',
            colorTextMenuItemHover: '#FFFFFF',
            colorTextMenuActive: 'rgba(255, 255, 255, 0.85)',
            colorTextMenuSecondary: '#FFFFFF',
            colorTextMenuSelected: '#FFFFFF',

        }

    },

    headerTitleRender: (logo, title, props) => {
        return <a> <img style={{height: '40px'}} src={'/img/login_logo.png'}/>&nbsp;&nbsp;<img
            style={{width: '103px', height: '34px'}} src={'/img/login_txt.png'}/></a>
    },
    menuDataRender: (menuDatas) => {
        menuDatas.forEach((menuData)=>{
            if (menuData.path === '/invoice'){
                menuData['hideInMenu']=true;
            }
        });
        return menuDatas;
    },
    // pageTitleRender: (props, title,{id,pageName} ) => {
    //     if (id.indexOf("invoice") >= 0|| id.indexOf("Invoice") >= 0) {
    //         return ""
    //     }
    //     return pageName;
    // }

};


export default Settings;
