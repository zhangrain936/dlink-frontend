import { Avatar, Button, Card, Input, message, Spin, Tabs, Tag, Alert } from 'antd';
import {
  AppleFilled,
  AndroidFilled,
  CheckCircleFilled,
  EditOutlined,
  GlobalOutlined,
  InfoCircleOutlined,
  MobileOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import React, { useEffect, useMemo, useState } from 'react';
import { history } from '@umijs/max';
import useUrlState from '@ahooksjs/use-url-state';
import { useRequest } from 'ahooks';
import { appList, saveApp, updateApp } from '@/services/ant-design-pro/api';
import GlobalConfig from '@/pages/Settings/GlobalConfig';
import PartnerMarketplace from '@/pages/PartnerMarketplace';
import styles from './index.less';

const platformMeta = {
  ios: {
    label: 'iOS',
    subLabel: 'Mobile device',
    store: 'Apple App Store',
    deviceType: 'Universal',
    namespaceLabel: 'iOS App ID',
    icon: <AppleFilled style={{ color: '#000' }} />,
  },
  android: {
    label: 'Android',
    subLabel: 'Mobile device',
    store: 'Google Play',
    deviceType: 'Phone and tablet',
    namespaceLabel: 'App Namespace',
    icon: <AndroidFilled style={{ color: '#3ddc84' }} />,
  },
  web: {
    label: 'Web',
    subLabel: 'Web app',
    store: 'Web',
    deviceType: 'Browser',
    namespaceLabel: 'Domain',
    icon: <GlobalOutlined style={{ color: '#1677ff' }} />,
  },
};

const formatIosAppId = (appNamespace) => {
  if (appNamespace?.startsWith('id') && /^id\d+$/.test(appNamespace)) {
    return appNamespace.slice(2);
  }
  return appNamespace || '';
};

const PlatformEditForm = ({ app, meta, accessAppid, onCancel, onRefresh }) => {
  const [form, setForm] = useState({
    appName: '',
    deviceKey: '',
    appNamespace: '',
    iosAppId: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      appName: app.appName || '',
      deviceKey: app.deviceKey || '',
      appNamespace: app.appNamespace || '',
      iosAppId: formatIosAppId(app.appNamespace),
    });
  }, [app]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (app.platform === 'ios') {
        if (!form.iosAppId?.trim()) {
          message.error('Please enter the iOS App ID');
          setSaving(false);
          return;
        }
        await updateApp({
          id: app.id,
          appNamespace: form.iosAppId.trim(),
          platform: app.platform,
          accessAppid,
        });
      } else {
        const payload = {
          id: app.id,
          appName: form.appName.trim(),
          appNamespace: form.appNamespace.trim(),
          platform: app.platform,
          accessAppid,
        };
        if (form.deviceKey?.trim()) {
          payload.deviceKey = form.deviceKey.trim();
        }
        await updateApp(payload);
      }
      message.success('Saved successfully');
      onCancel();
      onRefresh?.();
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Save failed';
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (app.platform === 'ios') {
    return (
      <div className={styles.editBody}>
        <div className={styles.editSection}>
          <div className={styles.editSectionTitle}>Store</div>
          <div className={styles.storeRow}>
            <ShopOutlined />
            <span>{meta.store}</span>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>iOS App ID</label>
            <Input
              value={form.iosAppId}
              onChange={(e) => updateField('iosAppId', e.target.value)}
              placeholder="Please enter the iOS App ID"
            />
            {form.iosAppId ? (
              <div className={styles.verifiedHint}>
                <CheckCircleFilled style={{ color: '#52c41a' }} />
                App ID verified
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.editSection}>
          <div className={styles.editSectionHeader}>
            <div className={styles.editSectionTitle}>Universal linking</div>
            <Tag>Optional</Tag>
          </div>
          <p className={styles.editSectionDesc}>
            Universal linking is Apple&apos;s deep linking protocol. It is required since iOS 9 and
            needs to be set up in your Apple developer account and Xcode.
          </p>
          <Alert
            className={styles.editAlert}
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            message="Universal Links require a branded domain. To enable our deep link solution, first go to App Information and set up a branded domain for your app, then return here and configure the platform-specific deep linking setup."
            action={
              <Button
                size="small"
                onClick={() => history.push(`/products/setting?encoding=${accessAppid || ''}`)}
              >
                Go to App Information
              </Button>
            }
          />
        </div>

        <div className={styles.editFooter}>
          <Button type="text" onClick={onCancel}>
            Discard changes
          </Button>
          <Button type="primary" loading={saving} onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    );
  }

  if (app.platform === 'android') {
    return (
      <div className={styles.editBody}>
        <div className={styles.editSection}>
          <div className={styles.editSectionTitle}>Store</div>
          <div className={styles.storeRow}>
            <ShopOutlined />
            <span>{meta.store}</span>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>App Name</label>
            <Input
              value={form.appName}
              onChange={(e) => updateField('appName', e.target.value)}
              placeholder="Please enter the App Name"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>App Namespace</label>
            <Input
              value={form.appNamespace}
              onChange={(e) => updateField('appNamespace', e.target.value)}
              placeholder="com.example.app"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>App ID</label>
            <Input
              value={form.deviceKey}
              disabled={!app.update}
              onChange={(e) => updateField('deviceKey', e.target.value)}
              placeholder="App ID"
            />
          </div>
        </div>
        <div className={styles.editFooter}>
          <Button type="text" onClick={onCancel}>
            Discard changes
          </Button>
          <Button type="primary" loading={saving} onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.editBody}>
      <div className={styles.editSection}>
        <div className={styles.editSectionTitle}>Web app</div>
        <div className={styles.formField}>
          <label className={styles.formLabel}>App Name</label>
          <Input
            value={form.appName}
            onChange={(e) => updateField('appName', e.target.value)}
            placeholder="Please enter the App Name"
          />
        </div>
        <div className={styles.formField}>
          <label className={styles.formLabel}>Domain</label>
          <Input
            value={form.appNamespace}
            onChange={(e) => updateField('appNamespace', e.target.value)}
            placeholder="h5.dlink.cloud"
          />
        </div>
      </div>
      <div className={styles.editFooter}>
        <Button type="text" onClick={onCancel}>
          Discard changes
        </Button>
        <Button type="primary" loading={saving} onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  );
};

const PlatformCard = ({ app, accessAppid, editing, onEdit, onCancelEdit, onRefresh }) => {
  const meta = platformMeta[app.platform] || {
    label: app.platform,
    subLabel: 'Mobile device',
    store: '-',
    deviceType: 'Universal',
    namespaceLabel: 'App Namespace',
    icon: <MobileOutlined />,
  };

  return (
    <Card
      className={styles.platformCard}
      title={
        <div className={styles.platformHead}>
          <div className={styles.platformIcon}>{meta.icon}</div>
          <div>
            <div className={styles.platformName}>{meta.label}</div>
            <div className={styles.platformSub}>{meta.subLabel}</div>
          </div>
        </div>
      }
      extra={
        editing ? null : (
          <Button type="text" icon={<EditOutlined />} onClick={onEdit}>
            Edit
          </Button>
        )
      }
    >
      {editing ? (
        <PlatformEditForm
          app={app}
          meta={meta}
          accessAppid={accessAppid}
          onCancel={onCancelEdit}
          onRefresh={onRefresh}
        />
      ) : (
        <>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Store</span>
            <span className={styles.detailValue}>
              <ShopOutlined />
              {meta.store}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              {app.platform === 'ios' ? 'Apple device type' : 'Device type'}
            </span>
            <span className={styles.detailValue}>
              <MobileOutlined />
              {meta.deviceType}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>{meta.namespaceLabel}</span>
            <span className={styles.detailValue}>
              {app.platform === 'ios'
                ? formatIosAppId(app.appNamespace) || '-'
                : app.appNamespace || '-'}
              {app.platform === 'ios' && app.appNamespace ? (
                <Tag color="success">Verified</Tag>
              ) : null}
            </span>
          </div>
          {app.platform === 'ios' ? (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Universal Linking</span>
              <span className={styles.detailValue}>
                <Tag>Disabled</Tag>
              </span>
            </div>
          ) : null}
        </>
      )}
    </Card>
  );
};

const additionalPlatformOptions = [
  {
    key: 'android',
    label: 'Android',
    icon: <AndroidFilled style={{ fontSize: 28, color: '#3ddc84' }} />,
  },
  {
    key: 'web',
    label: 'Web',
    icon: <GlobalOutlined style={{ fontSize: 28, color: '#1677ff' }} />,
  },
  {
    key: 'ios',
    label: 'iOS',
    icon: <AppleFilled style={{ fontSize: 28, color: '#000' }} />,
  },
];

const AdditionalPlatformsSection = ({ apps, accessAppid, onRefresh }) => {
  const [connectMode, setConnectMode] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState();
  const [appName, setAppName] = useState('');
  const [appNamespace, setAppNamespace] = useState('');
  const [saving, setSaving] = useState(false);

  const existingPlatforms = useMemo(
    () => apps.map((app) => app.platform).filter(Boolean),
    [apps],
  );

  const availablePlatforms = additionalPlatformOptions.filter(
    (item) => !existingPlatforms.includes(item.key),
  );

  const resetForm = () => {
    setSelectedPlatform(undefined);
    setAppName('');
    setAppNamespace('');
  };

  const handleDiscard = () => {
    setConnectMode(false);
    resetForm();
  };

  const handleSelectPlatform = (key) => {
    setSelectedPlatform(key);
    setAppName('');
    setAppNamespace('');
  };

  const isFormValid = () => {
    if (!selectedPlatform) {
      return false;
    }
    if (selectedPlatform === 'ios' || selectedPlatform === 'web') {
      return Boolean(appName?.trim() && appNamespace?.trim());
    }
    return true;
  };

  const handleSave = async () => {
    if (!selectedPlatform) {
      return;
    }
    if (selectedPlatform === 'android') {
      history.push(
        `/products/myapps?accessAppid=${accessAppid || ''}&platform=android&add=1`,
      );
      return;
    }
    if (selectedPlatform === 'ios' || selectedPlatform === 'web') {
      if (!isFormValid()) {
        message.error('Please fill in all required fields');
        return;
      }
      setSaving(true);
      try {
        await saveApp({
          appName: appName.trim(),
          appNamespace: appNamespace.trim(),
          platform: selectedPlatform,
          accessAppid,
        });
        message.success('Added successfully');
        handleDiscard();
        onRefresh?.();
      } catch (err) {
        const msg = err?.response?.data?.message || err?.message || 'Save failed';
        message.error(msg);
      } finally {
        setSaving(false);
      }
    }
  };

  if (!connectMode) {
    return (
      <div className={styles.additionalSection}>
        <div className={styles.additionalText}>
          <div className={styles.additionalTitle}>Additional platforms</div>
          <p className={styles.additionalDesc}>
            For additional platforms, we recommend creating single-platform apps. Separate
            single-platform apps record more accurate cost data and benefit from smoother
            integrations with many partners.
          </p>
        </div>
        <Button onClick={() => setConnectMode(true)} disabled={availablePlatforms.length === 0}>
          Connect additional platform
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.additionalSectionExpanded}>
      <div className={styles.additionalTitle}>Additional platforms</div>
      <p className={styles.additionalDesc}>
        For additional platforms, we recommend creating single-platform apps. Separate
        single-platform apps record more accurate cost data and benefit from smoother
        integrations with many partners.
      </p>
      <div className={styles.platformSelectLabel}>Select a platform</div>
      <div className={styles.platformOptions}>
        {availablePlatforms.map((item) => (
          <div
            key={item.key}
            className={`${styles.platformOptionCard} ${
              selectedPlatform === item.key ? styles.platformOptionCardActive : ''
            }`}
            onClick={() => handleSelectPlatform(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      {selectedPlatform === 'ios' ? (
        <div className={styles.platformForm}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>App Name</label>
            <Input
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Please enter the App Name"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>iOS App ID</label>
            <Input
              value={appNamespace}
              onChange={(e) => setAppNamespace(e.target.value)}
              placeholder="Please enter the iOS App ID"
            />
          </div>
        </div>
      ) : null}
      {selectedPlatform === 'web' ? (
        <div className={styles.platformForm}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>App Name</label>
            <Input
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Please enter the App Name"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Domain</label>
            <Input
              value={appNamespace}
              onChange={(e) => setAppNamespace(e.target.value)}
              placeholder="h5.dlink.cloud"
            />
          </div>
        </div>
      ) : null}
      <div className={styles.additionalFooter}>
        <Button type="text" onClick={handleDiscard}>
          Discard changes
        </Button>
        <Button
          type="primary"
          disabled={!isFormValid()}
          loading={saving}
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </div>
  );
};

const PlatformsTab = ({ apps, loading, accessAppid, onRefresh }) => {
  const [editingAppId, setEditingAppId] = useState(null);

  if (loading) {
    return <Spin style={{ display: 'block', margin: '48px auto' }} />;
  }

  return (
    <>
      {apps.map((app) => (
        <PlatformCard
          key={app.id}
          app={app}
          accessAppid={accessAppid}
          editing={editingAppId === app.id}
          onEdit={() => setEditingAppId(app.id)}
          onCancelEdit={() => setEditingAppId(null)}
          onRefresh={onRefresh}
        />
      ))}
      <AdditionalPlatformsSection
        apps={apps}
        accessAppid={accessAppid}
        onRefresh={onRefresh}
      />
    </>
  );
};

const DeveloperAppDetail = () => {
  const [params, setParams] = useUrlState({
    encoding: undefined,
    accessAppid: undefined,
    title: undefined,
    tab: 'platforms',
  });

  const accessAppid = params.accessAppid || params.encoding;
  const appTitle = params.title || accessAppid || 'Product';

  const { data: appData, loading, refresh } = useRequest(
    async () => {
      if (!accessAppid) {
        return { records: [] };
      }
      const { data } = await appList({ accessAppid, current: 1, pageSize: 100 });
      return data;
    },
    { refreshDeps: [accessAppid] },
  );

  const apps = useMemo(() => appData?.records || [], [appData]);

  const tabItems = [
    {
      key: 'setting',
      label: 'App Setting',
      children: (
        <div className={styles.embeddedPage}>
          <GlobalConfig />
        </div>
      ),
    },
    {
      key: 'platforms',
      label: 'Platforms',
      children: (
        <PlatformsTab
          apps={apps}
          loading={loading}
          accessAppid={accessAppid}
          onRefresh={refresh}
        />
      ),
    },
    {
      key: 'partner',
      label: 'Partner Marketplace',
      children: (
        <div className={styles.embeddedPage}>
          <PartnerMarketplace />
        </div>
      ),
    },
  ];

  return (
    <div className={styles.detailPage}>
      <div
        className={styles.breadcrumb}
        onClick={() => history.push('/products/product')}
      >
        All Products
      </div>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Avatar shape="square" size={48} style={{ backgroundColor: '#1677ff' }}>
            {appTitle?.[0]}
          </Avatar>
          <h1 className={styles.appTitle}>{appTitle}</h1>
        </div>
      </div>
      <Tabs
        className={styles.tabs}
        activeKey={params.tab || 'platforms'}
        onChange={(tab) =>
          setParams({
            encoding: params.encoding,
            accessAppid: accessAppid,
            title: params.title,
            tab,
          })
        }
        items={tabItems}
      />
    </div>
  );
};

export default DeveloperAppDetail;
