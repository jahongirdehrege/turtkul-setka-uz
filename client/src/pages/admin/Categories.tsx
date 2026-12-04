import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { App as AntdApp, Input, InputNumber, Modal, Popconfirm, Switch, Table, Tag, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { useApi } from '../../hooks/useApi';
import { useLocalized } from '../../hooks/useLocalized';
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
  uploadImages,
} from '../../services/admin.service';
import { apiErrorMessage, assetUrl } from '../../services/api';
import type { Category, ProductTranslations } from '../../types';
import { Close, Plus, Trash, Upload as UploadIcon } from '../../components/Icons';

const LOCALES = ['uz', 'ru', 'en'] as const;

interface CategoryFormState {
  slug: string;
  image: string | null;
  sortOrder: string;
  isActive: boolean;
  translations: ProductTranslations;
}

const emptyTranslations = (): ProductTranslations => ({
  uz: { name: '', description: '' },
  ru: { name: '', description: '' },
  en: { name: '', description: '' },
});

const emptyForm = (): CategoryFormState => ({
  slug: '',
  image: null,
  sortOrder: '0',
  isActive: true,
  translations: emptyTranslations(),
});

export default function AdminCategories() {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();
  const { categoryName } = useLocalized();
  const { data, loading, error, reload } = useApi(() => getAdminCategories(), []);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      slug: category.slug,
      image: category.image,
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
      translations: {
        uz: { ...category.translations.uz },
        ru: { ...category.translations.ru },
        en: { ...category.translations.en },
      },
    });
    setOpen(true);
  };

  const setTranslation = (locale: (typeof LOCALES)[number], field: 'name' | 'description', value: string) => {
    setForm((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [locale]: { ...current.translations[locale], [field]: value },
      },
    }));
  };

  const uploadProps: UploadProps = {
    showUploadList: false,
    accept: 'image/jpeg,image/png,image/webp,image/avif',
    disabled: uploading,
    customRequest: async ({ file, onSuccess, onError }) => {
      setUploading(true);
      try {
        const [image] = await uploadImages([file as File]);
        if (image) setForm((current) => ({ ...current, image: image.url }));
        onSuccess?.(image);
      } catch (uploadError) {
        message.error(t('errors.upload'));
        onError?.(uploadError as Error);
      } finally {
        setUploading(false);
      }
    },
  };

  const save = async () => {
    const invalid = LOCALES.some(
      (locale) => !form.translations[locale].name.trim() || !form.translations[locale].description.trim(),
    );
    if (invalid) {
      message.error(t('admin.form.required'));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim() || undefined,
        image: form.image,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
        translations: {
          uz: { name: form.translations.uz.name.trim(), description: form.translations.uz.description.trim() },
          ru: { name: form.translations.ru.name.trim(), description: form.translations.ru.description.trim() },
          en: { name: form.translations.en.name.trim(), description: form.translations.en.description.trim() },
        },
      };
      if (editing) await updateCategory(editing.id, payload);
      else await createCategory(payload);
      message.success(t('admin.categories.saved'));
      setOpen(false);
      reload();
    } catch (saveError) {
      message.error(apiErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setDeleting(id);
    try {
      await deleteCategory(id);
      message.success(t('admin.categories.deleted'));
      reload();
    } catch (deleteError) {
      message.error(apiErrorMessage(deleteError));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <span className="eyebrow">{t('admin.nav.categories')}</span>
          <h1>{t('admin.categories.title')}</h1>
          <p>{t('admin.categories.subtitle')}</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          <Plus size={17} />
          {t('admin.categories.add')}
        </button>
      </div>

      {error ? (
        <div className="admin-error">
          <p>{t('common.errorText')}</p>
          <button type="button" className="btn btn--sm" onClick={reload}>
            {t('common.retry')}
          </button>
        </div>
      ) : null}

      <div className="admin-panel">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={data ?? []}
          pagination={false}
          scroll={{ x: 860 }}
          locale={{ emptyText: t('admin.categories.empty') }}
          columns={[
            {
              title: t('admin.categories.image'),
              key: 'image',
              width: 86,
              render: (_value, record: Category) => (
                <span className="admin-thumb admin-thumb--wide">
                  <img
                    src={assetUrl(record.image ?? `/images/seed/category-${record.slug}.webp`)}
                    alt={categoryName(record)}
                    loading="lazy"
                  />
                </span>
              ),
            },
            {
              title: t('admin.categories.name'),
              key: 'name',
              render: (_value, record: Category) => (
                <div className="admin-name-cell">
                  <strong>{categoryName(record)}</strong>
                  <em>{record.slug}</em>
                </div>
              ),
            },
            {
              title: t('admin.categories.products'),
              dataIndex: 'productCount',
              key: 'productCount',
              render: (value: number) => <span className="admin-price">{value}</span>,
            },
            {
              title: t('admin.categories.sort'),
              dataIndex: 'sortOrder',
              key: 'sortOrder',
              width: 90,
            },
            {
              title: t('admin.categories.active'),
              key: 'active',
              render: (_value, record: Category) =>
                record.isActive ? <Tag color="green">{t('admin.products.active')}</Tag> : <Tag>{t('admin.products.inactive')}</Tag>,
            },
            {
              title: t('admin.products.actions'),
              key: 'actions',
              width: 150,
              render: (_value, record: Category) => (
                <div className="admin-actions">
                  <button type="button" className="admin-table-link" onClick={() => openEdit(record)}>
                    {t('common.edit')}
                  </button>
                  <Popconfirm
                    title={t('admin.products.deleteTitle')}
                    description={t('admin.categories.deleteConfirm')}
                    okText={t('common.delete')}
                    cancelText={t('common.cancel')}
                    okButtonProps={{ danger: true, loading: deleting === record.id }}
                    onConfirm={() => void remove(record.id)}
                  >
                    <button type="button" className="admin-table-link admin-table-link--danger" aria-label={t('common.delete')}>
                      <Trash size={15} />
                    </button>
                  </Popconfirm>
                </div>
              ),
            },
          ]}
        />
      </div>

      <Modal
        open={open}
        title={editing ? t('admin.categories.editTitle') : t('admin.categories.createTitle')}
        onCancel={() => setOpen(false)}
        onOk={() => void save()}
        okText={saving ? t('admin.form.saving') : t('common.save')}
        cancelText={t('common.cancel')}
        confirmLoading={saving}
        width={720}
        destroyOnClose
      >
        <div className="admin-modal-form">
          <div className="admin-modal-grid">
            <label className="field">
              <span>{t('admin.categories.slug')}</span>
              <Input value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} placeholder="qurilish-setkalari" />
            </label>
            <label className="field">
              <span>{t('admin.categories.sort')}</span>
              <InputNumber
                className="admin-number"
                min={0}
                max={9999}
                value={Number(form.sortOrder)}
                onChange={(value) => setForm((current) => ({ ...current, sortOrder: String(value ?? 0) }))}
              />
            </label>
            <label className="field admin-modal-switch">
              <span>{t('admin.categories.active')}</span>
              <Switch checked={form.isActive} onChange={(checked) => setForm((current) => ({ ...current, isActive: checked }))} />
            </label>
          </div>

          <div className="admin-modal-image">
            <span className="field-label">{t('admin.categories.image')}</span>
            <div className="admin-modal-image__row">
              {form.image ? (
                <div className="admin-modal-image__preview">
                  <img src={assetUrl(form.image)} alt="Category" />
                  <button type="button" onClick={() => setForm((current) => ({ ...current, image: null }))}>
                    <Close size={14} />
                  </button>
                </div>
              ) : null}
              <Upload {...uploadProps}>
                <button type="button" className="admin-upload admin-upload--compact" disabled={uploading}>
                  <UploadIcon size={20} />
                  <strong>{uploading ? t('common.loading') : t('admin.form.upload')}</strong>
                </button>
              </Upload>
            </div>
          </div>

          {LOCALES.map((locale) => (
            <div className="admin-modal-locale" key={locale}>
              <span className="admin-modal-locale__label">{locale.toUpperCase()}</span>
              <Input
                value={form.translations[locale].name}
                onChange={(event) => setTranslation(locale, 'name', event.target.value)}
                placeholder={t('admin.categories.name')}
                addonBefore={t('admin.categories.name')}
                maxLength={220}
              />
              <Input.TextArea
                value={form.translations[locale].description}
                onChange={(event) => setTranslation(locale, 'description', event.target.value)}
                placeholder={t('admin.categories.description')}
                rows={2}
                maxLength={12000}
              />
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
