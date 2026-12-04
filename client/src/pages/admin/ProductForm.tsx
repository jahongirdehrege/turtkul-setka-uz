import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, App as AntdApp, Input, InputNumber, Select, Switch, Tabs, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { useApi } from '../../hooks/useApi';
import { useLocalized } from '../../hooks/useLocalized';
import { createProduct, getAdminCategories, getAdminProduct, updateProduct, uploadImages } from '../../services/admin.service';
import { apiErrorMessage, assetUrl } from '../../services/api';
import type { LocalizedText, ProductTranslations } from '../../types';
import { ArrowLeft, Close, Plus, Trash, Upload as UploadIcon } from '../../components/Icons';

const LOCALES = ['uz', 'ru', 'en'] as const;
const UNITS = ['m2', 'metr', 'kg', 'dona', 'rulon', 'm3', 'litr', 'komplekt', 'boshqa'];
const tabKey = (locale: (typeof LOCALES)[number]) =>
  `admin.form.tab${locale.charAt(0).toUpperCase()}${locale.slice(1)}` as const;

interface SpecRow {
  key: LocalizedText;
  value: LocalizedText;
}

interface FormImage {
  url: string;
  publicId?: string;
  alt: string;
  isPrimary: boolean;
}

interface FormState {
  slug: string;
  categoryId: string;
  price: string;
  unit: string;
  isActive: boolean;
  inStock: boolean;
  isFeatured: boolean;
  isNew: boolean;
  sortOrder: string;
  translations: ProductTranslations;
  specs: SpecRow[];
  images: FormImage[];
}

const emptyLocalized = (): LocalizedText => ({ uz: '', ru: '', en: '' });

const emptyTranslations = (): ProductTranslations => ({
  uz: { name: '', description: '' },
  ru: { name: '', description: '' },
  en: { name: '', description: '' },
});

const emptyForm = (): FormState => ({
  slug: '',
  categoryId: '',
  price: '',
  unit: 'm2',
  isActive: true,
  inStock: true,
  isFeatured: false,
  isNew: false,
  sortOrder: '0',
  translations: emptyTranslations(),
  specs: [],
  images: [],
});

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();
  const { categoryName } = useLocalized();
  const navigate = useNavigate();

  const categories = useApi(() => getAdminCategories(), []);
  const existing = useApi(() => (id ? getAdminProduct(id) : Promise.resolve(null)), [id]);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [ready, setReady] = useState(!isEdit);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);

  useEffect(() => {
    if (!isEdit) {
      setReady(true);
      return;
    }
    const product = existing.data;
    if (!product) return;
    setForm({
      slug: product.slug,
      categoryId: product.categoryId,
      price: String(product.price),
      unit: product.unit,
      isActive: product.isActive,
      inStock: product.inStock,
      isFeatured: product.isFeatured,
      isNew: product.isNew,
      sortOrder: String(product.sortOrder),
      translations: {
        uz: { ...product.translations.uz },
        ru: { ...product.translations.ru },
        en: { ...product.translations.en },
      },
      specs: (product.specs ?? []).map((spec) => ({
        key: { ...spec.key },
        value: { ...spec.value },
      })),
      images: product.images.map((image) => ({
        url: image.url,
        publicId: image.publicId ?? undefined,
        alt: image.alt,
        isPrimary: image.isPrimary,
      })),
    });
    setReady(true);
  }, [existing.data, isEdit]);

  const patch = (next: Partial<FormState>) => setForm((current) => ({ ...current, ...next }));

  const setTranslation = (locale: (typeof LOCALES)[number], field: 'name' | 'description', value: string) => {
    setForm((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [locale]: { ...current.translations[locale], [field]: value },
      },
    }));
  };

  const setSpec = (index: number, field: 'key' | 'value', locale: (typeof LOCALES)[number], value: string) => {
    setForm((current) => ({
      ...current,
      specs: current.specs.map((spec, specIndex) =>
        specIndex === index ? { ...spec, [field]: { ...spec[field], [locale]: value } } : spec,
      ),
    }));
  };

  const addSpec = () => {
    if (form.specs.length >= 40) return;
    patch({ specs: [...form.specs, { key: emptyLocalized(), value: emptyLocalized() }] });
  };

  const removeSpec = (index: number) => {
    patch({ specs: form.specs.filter((_spec, specIndex) => specIndex !== index) });
  };

  const removeImage = (index: number) => {
    setForm((current) => {
      const images = current.images.filter((_image, imageIndex) => imageIndex !== index);
      if (images.length && !images.some((image) => image.isPrimary)) images[0].isPrimary = true;
      return { ...current, images };
    });
  };

  const setPrimary = (index: number) => {
    patch({ images: form.images.map((image, imageIndex) => ({ ...image, isPrimary: imageIndex === index })) });
  };

  const uploadProps: UploadProps = {
    multiple: true,
    showUploadList: false,
    accept: 'image/jpeg,image/png,image/webp,image/avif',
    disabled: uploading > 0 || form.images.length >= 12,
    beforeUpload: (file) => {
      if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) {
        message.error(t('errors.upload'));
        return Upload.LIST_IGNORE;
      }
      if (file.size > 10 * 1024 * 1024) {
        message.error(t('errors.upload'));
        return Upload.LIST_IGNORE;
      }
      return true;
    },
    customRequest: async ({ file, onSuccess, onError }) => {
      if (form.images.length + uploading >= 12) {
        message.error(t('errors.maxImages'));
        onError?.(new Error('MAX_IMAGES'));
        return;
      }
      setUploading((value) => value + 1);
      try {
        const [image] = await uploadImages([file as File]);
        if (image) {
          setForm((current) => ({
            ...current,
            images: [
              ...current.images,
              {
                url: image.url,
                publicId: image.publicId,
                alt: '',
                isPrimary: current.images.length === 0,
              },
            ],
          }));
        }
        onSuccess?.(image);
      } catch (error) {
        message.error(t('errors.upload'));
        onError?.(error as Error);
      } finally {
        setUploading((value) => value - 1);
      }
    },
  };

  const validate = (): string[] => {
    const list: string[] = [];
    if (!form.categoryId) list.push(t('admin.form.selectCategory'));
    if (!form.price || Number(form.price) <= 0) list.push(t('admin.form.priceRequired'));
    if (form.images.length === 0) list.push(t('admin.form.imagesRequired'));
    LOCALES.forEach((locale) => {
      if (!form.translations[locale].name.trim() || !form.translations[locale].description.trim()) {
        list.push(`${t(tabKey(locale))}: ${t('admin.form.required')}`);
      }
    });
    form.specs.forEach((spec, index) => {
      LOCALES.forEach((locale) => {
        if (!spec.key[locale].trim() || !spec.value[locale].trim()) {
          list.push(`${t('admin.form.specs')} ${index + 1}: ${t('admin.form.required')}`);
        }
      });
    });
    return Array.from(new Set(list));
  };

  const submit = async () => {
    const validation = validate();
    setErrors(validation);
    if (validation.length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim() || undefined,
        categoryId: form.categoryId,
        price: Number(form.price),
        currency: 'UZS' as const,
        unit: form.unit,
        isActive: form.isActive,
        inStock: form.inStock,
        isFeatured: form.isFeatured,
        isNew: form.isNew,
        sortOrder: Number(form.sortOrder) || 0,
        translations: {
          uz: { name: form.translations.uz.name.trim(), description: form.translations.uz.description.trim() },
          ru: { name: form.translations.ru.name.trim(), description: form.translations.ru.description.trim() },
          en: { name: form.translations.en.name.trim(), description: form.translations.en.description.trim() },
        },
        specs: form.specs.map((spec) => ({
          key: { uz: spec.key.uz.trim(), ru: spec.key.ru.trim(), en: spec.key.en.trim() },
          value: { uz: spec.value.uz.trim(), ru: spec.value.ru.trim(), en: spec.value.en.trim() },
        })),
        images: form.images.map((image) => ({
          url: image.url,
          publicId: image.publicId,
          alt: image.alt || undefined,
          isPrimary: image.isPrimary,
        })),
      };

      if (isEdit && id) {
        await updateProduct(id, payload);
        message.success(t('admin.form.updated'));
      } else {
        await createProduct(payload);
        message.success(t('admin.form.created'));
      }
      navigate('/admin/products');
    } catch (error) {
      const text = apiErrorMessage(error);
      message.error(text === 'NETWORK_ERROR' ? t('errors.network') : text);
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && existing.loading) {
    return (
      <div className="admin-page">
        <div className="admin-loading">
          <span className="admin-boot__spinner" />
          {t('common.loading')}
        </div>
      </div>
    );
  }

  if (isEdit && (existing.error || (!existing.data && !existing.loading))) {
    return (
      <div className="admin-page">
        <div className="admin-error">
          <p>{t('common.errorText')}</p>
          <Link to="/admin/products" className="btn btn--sm">
            {t('admin.form.backToList')}
          </Link>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="admin-page">
        <div className="admin-loading">
          <span className="admin-boot__spinner" />
          {t('common.loading')}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page admin-form-page">
      <div className="admin-page__head">
        <div>
          <Link to="/admin/products" className="admin-back">
            <ArrowLeft size={15} />
            {t('admin.form.backToList')}
          </Link>
          <h1>{isEdit ? t('admin.form.editTitle') : t('admin.form.createTitle')}</h1>
          <p>{isEdit ? t('admin.form.editSubtitle') : t('admin.form.createSubtitle')}</p>
        </div>
        <div className="admin-form-page__actions">
          <Link to="/admin/products" className="btn btn--ghost">
            {t('admin.form.cancel')}
          </Link>
          <button type="button" className="btn btn--primary" onClick={() => void submit()} disabled={saving || uploading > 0}>
            {saving ? t('admin.form.saving') : t('admin.form.save')}
          </button>
        </div>
      </div>

      {errors.length ? (
        <Alert
          type="error"
          showIcon
          className="admin-form-errors"
          message={t('errors.validation')}
          description={
            <ul>
              {errors.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          }
        />
      ) : null}

      <div className="admin-form-layout">
        <div className="admin-form-main">
          <section className="admin-card">
            <div className="admin-card__head">
              <h2>{t('admin.form.main')}</h2>
            </div>

            <Tabs
              className="admin-locale-tabs"
              items={LOCALES.map((locale) => ({
                key: locale,
                label: t(tabKey(locale)),
                children: (
                  <div className="admin-form-grid">
                    <label className="field admin-field--full">
                      <span>{t('admin.form.name')} · {locale.toUpperCase()}</span>
                      <Input
                        size="large"
                        value={form.translations[locale].name}
                        onChange={(event) => setTranslation(locale, 'name', event.target.value)}
                        maxLength={220}
                        placeholder={t('admin.form.name')}
                      />
                    </label>
                    <label className="field admin-field--full">
                      <span>{t('admin.form.description')} · {locale.toUpperCase()}</span>
                      <Input.TextArea
                        value={form.translations[locale].description}
                        onChange={(event) => setTranslation(locale, 'description', event.target.value)}
                        rows={5}
                        maxLength={12000}
                        showCount
                        placeholder={t('admin.form.description')}
                      />
                    </label>
                  </div>
                ),
              }))}
            />

            <div className="admin-form-grid">
              <label className="field">
                <span>{t('admin.form.slug')}</span>
                <Input
                  size="large"
                  value={form.slug}
                  onChange={(event) => patch({ slug: event.target.value })}
                  placeholder="qurilish-setkasi-3mm"
                  maxLength={90}
                />
                <small className="admin-hint">{t('admin.form.slugHint')}</small>
              </label>

              <label className="field">
                <span>{t('admin.form.category')}</span>
                <Select
                  size="large"
                  value={form.categoryId || undefined}
                  onChange={(value) => patch({ categoryId: value })}
                  placeholder={t('admin.form.selectCategory')}
                  options={(categories.data ?? []).map((category) => ({
                    value: category.id,
                    label: categoryName(category),
                  }))}
                  showSearch
                  optionFilterProp="label"
                />
              </label>

              <label className="field">
                <span>{t('admin.form.price')}</span>
                <InputNumber
                  size="large"
                  className="admin-number"
                  min={0}
                  step={1000}
                  value={form.price === '' ? null : Number(form.price)}
                  onChange={(value) => patch({ price: value === null || value === undefined ? '' : String(value) })}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
                  parser={(value) => Number((value ?? '').replace(/\s/g, ''))}
                  placeholder="0"
                />
                <small className="admin-hint">{t('admin.form.priceHint')}</small>
              </label>

              <label className="field">
                <span>{t('admin.form.unit')}</span>
                <Select
                  size="large"
                  value={form.unit}
                  onChange={(value) => patch({ unit: value })}
                  options={UNITS.map((unit) => ({ value: unit, label: t(`units.${unit}`) }))}
                />
              </label>

              <label className="field">
                <span>{t('admin.form.sortOrder')}</span>
                <InputNumber
                  size="large"
                  className="admin-number"
                  min={0}
                  max={9999}
                  value={Number(form.sortOrder)}
                  onChange={(value) => patch({ sortOrder: String(value ?? 0) })}
                />
              </label>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card__head">
              <div>
                <h2>{t('admin.form.specs')}</h2>
                <p>{t('admin.form.specsHint')}</p>
              </div>
              <button type="button" className="btn btn--sm" onClick={addSpec} disabled={form.specs.length >= 40}>
                <Plus size={15} />
                {t('admin.form.addSpec')}
              </button>
            </div>

            {form.specs.length === 0 ? (
              <p className="admin-empty-note">{t('admin.form.specsHint')}</p>
            ) : (
              <div className="admin-specs">
                {form.specs.map((spec, index) => (
                  <div className="admin-spec" key={`spec-${index}`}>
                    <div className="admin-spec__head">
                      <strong>
                        {t('admin.form.specs')} {String(index + 1).padStart(2, '0')}
                      </strong>
                      <button type="button" className="admin-table-link admin-table-link--danger" onClick={() => removeSpec(index)}>
                        <Trash size={15} />
                        {t('admin.form.removeSpec')}
                      </button>
                    </div>
                    <div className="admin-spec__grid">
                      <div className="admin-spec__group">
                        <span>{t('admin.form.specName')}</span>
                        {LOCALES.map((locale) => (
                          <Input
                            key={`key-${locale}`}
                            value={spec.key[locale]}
                            onChange={(event) => setSpec(index, 'key', locale, event.target.value)}
                            placeholder={locale.toUpperCase()}
                            maxLength={120}
                            addonBefore={locale.toUpperCase()}
                          />
                        ))}
                      </div>
                      <div className="admin-spec__group">
                        <span>{t('admin.form.specValue')}</span>
                        {LOCALES.map((locale) => (
                          <Input
                            key={`value-${locale}`}
                            value={spec.value[locale]}
                            onChange={(event) => setSpec(index, 'value', locale, event.target.value)}
                            placeholder={locale.toUpperCase()}
                            maxLength={400}
                            addonBefore={locale.toUpperCase()}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="admin-form-side">
          <section className="admin-card">
            <div className="admin-card__head">
              <h2>{t('admin.form.images')}</h2>
              <span className="admin-badge">{form.images.length} / 12</span>
            </div>
            <p className="admin-hint">{t('admin.form.imagesHint')}</p>

            <Upload {...uploadProps}>
              <button type="button" className="admin-upload" disabled={uploading > 0 || form.images.length >= 12}>
                <span className="admin-upload__icon">
                  <UploadIcon size={22} />
                </span>
                <strong>{uploading > 0 ? t('common.loading') : t('admin.form.upload')}</strong>
                <span>{t('admin.form.uploadHint')}</span>
              </button>
            </Upload>

            {form.images.length ? (
              <div className="admin-images">
                {form.images.map((image, index) => (
                  <div className={`admin-image ${image.isPrimary ? 'is-primary' : ''}`} key={`${image.url}-${index}`}>
                    <img src={assetUrl(image.url)} alt={image.alt || `Image ${index + 1}`} />
                    {image.isPrimary ? <span className="admin-image__badge">{t('admin.form.primary')}</span> : null}
                    <div className="admin-image__actions">
                      {!image.isPrimary ? (
                        <button type="button" onClick={() => setPrimary(index)} title={t('admin.form.setPrimary')}>
                          <span>★</span>
                        </button>
                      ) : null}
                      <button type="button" onClick={() => removeImage(index)} title={t('admin.form.removeImage')}>
                        <Close size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="admin-card">
            <div className="admin-card__head">
              <h2>{t('admin.form.flags')}</h2>
            </div>
            <div className="admin-switches">
              <label>
                <span>{t('admin.form.isActive')}</span>
                <Switch checked={form.isActive} onChange={(checked) => patch({ isActive: checked })} />
              </label>
              <label>
                <span>{t('admin.form.inStock')}</span>
                <Switch checked={form.inStock} onChange={(checked) => patch({ inStock: checked })} />
              </label>
              <label>
                <span>{t('admin.form.isFeatured')}</span>
                <Switch checked={form.isFeatured} onChange={(checked) => patch({ isFeatured: checked })} />
              </label>
              <label>
                <span>{t('admin.form.isNew')}</span>
                <Switch checked={form.isNew} onChange={(checked) => patch({ isNew: checked })} />
              </label>
            </div>
          </section>

          <section className="admin-card admin-card--sticky">
            <button
              type="button"
              className="btn btn--primary btn--block btn--lg"
              onClick={() => void submit()}
              disabled={saving || uploading > 0}
            >
              {saving ? t('admin.form.saving') : t('admin.form.save')}
            </button>
            <Link to="/admin/products" className="btn btn--ghost btn--block">
              {t('admin.form.cancel')}
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
