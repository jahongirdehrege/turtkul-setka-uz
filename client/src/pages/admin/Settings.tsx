import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { App as AntdApp, Input, Tabs } from 'antd';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { changePassword, getAdminSettings, updateProfile, updateSettings } from '../../services/admin.service';
import { apiErrorMessage } from '../../services/api';
import type { LocalizedText, Settings } from '../../types';
import { Close, Plus, Shield } from '../../components/Icons';

const LOCALES = ['uz', 'ru', 'en'] as const;

function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="admin-localized">
      <span className="admin-localized__label">{label}</span>
      {LOCALES.map((locale) => (
        <label className="admin-localized__row" key={locale}>
          <em>{locale.toUpperCase()}</em>
          {multiline ? (
            <Input.TextArea
              rows={rows}
              value={value[locale]}
              onChange={(event) => onChange({ ...value, [locale]: event.target.value })}
            />
          ) : (
            <Input value={value[locale]} onChange={(event) => onChange({ ...value, [locale]: event.target.value })} />
          )}
        </label>
      ))}
    </div>
  );
}

function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="admin-card">
      <div className="admin-card__head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function AdminSettings() {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();
  const { admin, setAdmin } = useAuth();
  const { refresh: refreshPublicSettings } = useSettings();
  const { data, loading, error, reload } = useApi(() => getAdminSettings(), []);

  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [profileName, setProfileName] = useState(admin?.name ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  useEffect(() => {
    if (admin?.name) setProfileName(admin.name);
  }, [admin?.name]);

  const update = (patch: Partial<Settings>) => setForm((current) => (current ? { ...current, ...patch } : current));

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await updateSettings(form);
      await refreshPublicSettings();
      message.success(t('admin.settings.saved'));
    } catch (saveError) {
      message.error(apiErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async () => {
    if (!profileName.trim()) {
      message.error(t('admin.form.required'));
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfile(profileName.trim());
      setAdmin(updated);
      message.success(t('admin.settings.profileSaved'));
    } catch (profileError) {
      message.error(apiErrorMessage(profileError));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    if (newPassword !== confirmPassword) {
      message.error(t('admin.settings.passwordMismatch'));
      return;
    }
    if (newPassword.length < 10) {
      message.error(t('admin.settings.passwordHint'));
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      message.success(t('admin.settings.passwordSaved'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (passwordError) {
      message.error(apiErrorMessage(passwordError));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading || (!form && !error)) {
    return (
      <div className="admin-page">
        <div className="admin-loading">
          <span className="admin-boot__spinner" />
          {t('common.loading')}
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="admin-page">
        <div className="admin-error">
          <p>{t('common.errorText')}</p>
          <button type="button" className="btn btn--sm" onClick={reload}>
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  const contactTab = (
    <div className="admin-form-layout admin-form-layout--settings">
      <div className="admin-form-main">
        <Card title={t('admin.settings.contactTitle')} subtitle={t('admin.settings.contactSubtitle')}>
          <div className="admin-form-grid">
            <label className="field">
              <span>{t('admin.categories.name')}</span>
              <Input size="large" value={form.siteName} onChange={(event) => update({ siteName: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.email')}</span>
              <Input size="large" value={form.email} onChange={(event) => update({ email: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.phone')}</span>
              <Input size="large" value={form.phone} onChange={(event) => update({ phone: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.phone2')}</span>
              <Input size="large" value={form.phone2} onChange={(event) => update({ phone2: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.telegram')}</span>
              <Input size="large" value={form.telegram} onChange={(event) => update({ telegram: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.instagram')}</span>
              <Input size="large" value={form.instagram} onChange={(event) => update({ instagram: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.facebook')}</span>
              <Input size="large" value={form.facebook} onChange={(event) => update({ facebook: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.youtube')}</span>
              <Input size="large" value={form.youtube} onChange={(event) => update({ youtube: event.target.value })} />
            </label>
            <label className="field">
              <span>{t('admin.settings.tiktok')}</span>
              <Input size="large" value={form.tiktok} onChange={(event) => update({ tiktok: event.target.value })} />
            </label>
            <label className="field admin-field--full">
              <span>{t('admin.settings.mapUrl')}</span>
              <Input size="large" value={form.mapEmbedUrl} onChange={(event) => update({ mapEmbedUrl: event.target.value })} />
            </label>
          </div>

          <LocalizedField
            label={t('admin.settings.address')}
            value={form.address}
            onChange={(address) => update({ address })}
            multiline
            rows={2}
          />
          <LocalizedField
            label={t('admin.settings.hours')}
            value={form.workHours}
            onChange={(workHours) => update({ workHours })}
          />
        </Card>
      </div>
    </div>
  );

  const homeTab = (
    <div className="admin-form-layout admin-form-layout--settings">
      <div className="admin-form-main">
        <Card title={t('admin.settings.homeTitle')} subtitle={t('admin.settings.homeSubtitle')}>
          <LocalizedField
            label={t('admin.settings.heroBadge')}
            value={form.hero.badge}
            onChange={(badge) => update({ hero: { ...form.hero, badge } })}
          />
          <div className="admin-form-grid">
            <LocalizedField
              label={t('admin.settings.heroTitle')}
              value={form.hero.title}
              onChange={(title) => update({ hero: { ...form.hero, title } })}
            />
            <LocalizedField
              label={t('admin.settings.heroAccent')}
              value={form.hero.accent}
              onChange={(accent) => update({ hero: { ...form.hero, accent } })}
            />
          </div>
          <LocalizedField
            label={t('admin.settings.heroSubtitle')}
            value={form.hero.subtitle}
            onChange={(subtitle) => update({ hero: { ...form.hero, subtitle } })}
            multiline
            rows={2}
          />
          <div className="admin-form-grid">
            <LocalizedField
              label={t('admin.settings.ctaPrimary')}
              value={form.hero.ctaPrimary}
              onChange={(ctaPrimary) => update({ hero: { ...form.hero, ctaPrimary } })}
            />
            <LocalizedField
              label={t('admin.settings.ctaSecondary')}
              value={form.hero.ctaSecondary}
              onChange={(ctaSecondary) => update({ hero: { ...form.hero, ctaSecondary } })}
            />
          </div>

          <div className="admin-divider" />

          <LocalizedField
            label={t('admin.settings.aboutTitle')}
            value={form.about.title}
            onChange={(title) => update({ about: { ...form.about, title } })}
          />
          <LocalizedField
            label={t('admin.settings.aboutText')}
            value={form.about.text}
            onChange={(text) => update({ about: { ...form.about, text } })}
            multiline
            rows={4}
          />

          <div className="admin-subhead">
            <span>{t('admin.settings.stats')}</span>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() =>
                update({ stats: [...form.stats, { value: '', label: { uz: '', ru: '', en: '' } }] })
              }
              disabled={form.stats.length >= 6}
            >
              <Plus size={14} />
              {t('common.add')}
            </button>
          </div>
          <div className="admin-repeater">
            {form.stats.map((stat, index) => (
              <div className="admin-repeater__item" key={`stat-${index}`}>
                <div className="admin-repeater__head">
                  <strong>{t('admin.settings.stats')} {index + 1}</strong>
                  <button
                    type="button"
                    className="admin-table-link admin-table-link--danger"
                    onClick={() => update({ stats: form.stats.filter((_item, itemIndex) => itemIndex !== index) })}
                  >
                    <Close size={14} />
                  </button>
                </div>
                <label className="field">
                  <span>{t('admin.settings.statValue')}</span>
                  <Input
                    value={stat.value}
                    onChange={(event) =>
                      update({
                        stats: form.stats.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, value: event.target.value } : item,
                        ),
                      })
                    }
                    placeholder="500+"
                  />
                </label>
                <LocalizedField
                  label={t('admin.settings.statLabel')}
                  value={stat.label}
                  onChange={(label) =>
                    update({
                      stats: form.stats.map((item, itemIndex) => (itemIndex === index ? { ...item, label } : item)),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );

  const seoTab = (
    <div className="admin-form-layout admin-form-layout--settings">
      <div className="admin-form-main">
        <Card title={t('admin.settings.seoTab')} subtitle={t('admin.settings.seoHint')}>
          <LocalizedField
            label={t('admin.settings.seoTitle')}
            value={form.seo.title}
            onChange={(title) => update({ seo: { ...form.seo, title } })}
          />
          <LocalizedField
            label={t('admin.settings.seoDescription')}
            value={form.seo.description}
            onChange={(description) => update({ seo: { ...form.seo, description } })}
            multiline
            rows={3}
          />
          <LocalizedField
            label={t('admin.settings.seoKeywords')}
            value={form.seo.keywords}
            onChange={(keywords) => update({ seo: { ...form.seo, keywords } })}
            multiline
            rows={2}
          />
        </Card>
      </div>
    </div>
  );

  const accountTab = (
    <div className="admin-form-layout admin-form-layout--settings">
      <div className="admin-form-main">
        <Card title={t('admin.settings.profileTitle')} subtitle={admin?.email}>
          <div className="admin-form-grid">
            <label className="field">
              <span>{t('admin.settings.profileName')}</span>
              <Input size="large" value={profileName} onChange={(event) => setProfileName(event.target.value)} />
            </label>
          </div>
          <div className="admin-form-actions">
            <button type="button" className="btn btn--primary" onClick={() => void saveProfile()} disabled={savingProfile}>
              {savingProfile ? t('common.loading') : t('admin.settings.updateProfile')}
            </button>
          </div>
        </Card>

        <Card
          title={t('admin.settings.updatePassword')}
          subtitle={t('admin.settings.passwordHint')}
          action={
            <span className="admin-secure">
              <Shield size={15} />
              bcrypt · 12 rounds
            </span>
          }
        >
          <div className="admin-form-grid">
            <label className="field admin-field--full">
              <span>{t('admin.settings.currentPassword')}</span>
              <Input.Password
                size="large"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>
            <label className="field">
              <span>{t('admin.settings.newPassword')}</span>
              <Input.Password
                size="large"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
              />
            </label>
            <label className="field">
              <span>{t('admin.settings.confirmPassword')}</span>
              <Input.Password
                size="large"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
              />
            </label>
          </div>
          <div className="admin-form-actions">
            <button type="button" className="btn btn--primary" onClick={() => void savePassword()} disabled={savingPassword}>
              {savingPassword ? t('common.loading') : t('admin.settings.updatePassword')}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <span className="eyebrow">{t('admin.nav.settings')}</span>
          <h1>{t('admin.settings.title')}</h1>
          <p>{t('admin.settings.subtitle')}</p>
        </div>
        <span className="admin-hint">{t('admin.settings.languageHint')}</span>
      </div>

      <Tabs
        className="admin-settings-tabs"
        items={[
          { key: 'contact', label: t('admin.settings.contactTab'), children: contactTab },
          { key: 'home', label: t('admin.settings.homeTab'), children: homeTab },
          { key: 'seo', label: t('admin.settings.seoTab'), children: seoTab },
          { key: 'account', label: t('admin.settings.accountTab'), children: accountTab },
        ]}
        tabBarExtraContent={
          <button type="button" className="btn btn--primary" onClick={() => void save()} disabled={saving}>
            {saving ? t('common.loading') : t('admin.settings.save')}
          </button>
        }
      />
    </div>
  );
}
