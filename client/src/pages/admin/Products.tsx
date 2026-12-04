import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { App as AntdApp, Input, Popconfirm, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useApi, useDebouncedValue } from '../../hooks/useApi';
import { useLocalized } from '../../hooks/useLocalized';
import { deleteProduct, getAdminCategories, getAdminProducts } from '../../services/admin.service';
import { apiErrorMessage, assetUrl } from '../../services/api';
import type { Product } from '../../types';
import { formatDate, formatPrice } from '../../utils/format';
import { ArrowRight, Plus, Search, Trash } from '../../components/Icons';

const PAGE_SIZE = 12;

export default function AdminProducts() {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();
  const { locale, productName, categoryName, unitLabel } = useLocalized();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, 350);
  const [status, setStatus] = useState<'all' | 'active' | 'inactive' | 'out_of_stock'>('all');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);

  const categories = useApi(() => getAdminCategories(), []);
  const { data, loading, error, reload } = useApi(
    () =>
      getAdminProducts({
        page,
        limit: PAGE_SIZE,
        q: debounced.trim() || undefined,
        status,
        category: category || undefined,
      }),
    [page, debounced, status, category],
  );

  const remove = async (id: string) => {
    setDeleting(id);
    try {
      await deleteProduct(id);
      message.success(t('admin.products.deleted'));
      if (data && data.items.length === 1 && page > 1) setPage((value) => value - 1);
      else reload();
    } catch (err) {
      message.error(apiErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  const columns: ColumnsType<Product> = [
    {
      title: t('admin.products.image'),
      key: 'image',
      width: 76,
      render: (_value, record) => (
        <span className="admin-thumb">
          <img src={assetUrl(record.images[0]?.url)} alt={productName(record)} loading="lazy" />
        </span>
      ),
    },
    {
      title: t('admin.products.name'),
      key: 'name',
      render: (_value, record) => (
        <div className="admin-name-cell">
          <Link to={`/admin/products/${record.id}`}>{productName(record)}</Link>
          <em>{record.slug}</em>
        </div>
      ),
    },
    {
      title: t('admin.products.category'),
      key: 'category',
      render: (_value, record) => categoryName(record.category) || '—',
    },
    {
      title: t('admin.products.price'),
      key: 'price',
      render: (_value, record) => (
        <span className="admin-price">
          {formatPrice(record.price)}
          <em>/ {unitLabel(record.unit)}</em>
        </span>
      ),
    },
    {
      title: t('admin.products.status'),
      key: 'status',
      render: (_value, record) => (
        <div className="admin-tags">
          {record.isActive ? <Tag color="green">{t('admin.products.active')}</Tag> : <Tag>{t('admin.products.inactive')}</Tag>}
          {!record.inStock ? <Tag color="orange">{t('admin.products.outOfStock')}</Tag> : null}
        </div>
      ),
    },
    {
      title: t('admin.dashboard.updated'),
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (value: string) => formatDate(value, locale),
    },
    {
      title: t('admin.products.actions'),
      key: 'actions',
      width: 170,
      render: (_value, record) => (
        <div className="admin-actions">
          <button type="button" className="admin-table-link" onClick={() => navigate(`/admin/products/${record.id}`)}>
            {t('admin.products.edit')}
            <ArrowRight size={14} />
          </button>
          <Popconfirm
            title={t('admin.products.deleteTitle')}
            description={t('admin.products.deleteConfirm')}
            okText={t('common.delete')}
            cancelText={t('common.cancel')}
            okButtonProps={{ danger: true, loading: deleting === record.id }}
            onConfirm={() => void remove(record.id)}
          >
            <button type="button" className="admin-table-link admin-table-link--danger" aria-label={t('admin.products.delete')}>
              <Trash size={15} />
            </button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <span className="eyebrow">{t('admin.nav.products')}</span>
          <h1>{t('admin.products.title')}</h1>
          <p>{t('admin.products.subtitle')}</p>
        </div>
        <Link to="/admin/products/new" className="btn btn--primary">
          <Plus size={17} />
          {t('admin.products.add')}
        </Link>
      </div>

      <div className="admin-toolbar">
        <Input
          allowClear
          size="large"
          prefix={<Search size={17} />}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder={t('admin.products.search')}
          className="admin-toolbar__search"
        />
        <Select
          size="large"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: t('admin.products.all') },
            { value: 'active', label: t('admin.products.active') },
            { value: 'inactive', label: t('admin.products.inactive') },
            { value: 'out_of_stock', label: t('admin.products.outOfStock') },
          ]}
          className="admin-toolbar__select"
        />
        <Select
          size="large"
          allowClear
          value={category || undefined}
          onChange={(value) => {
            setCategory(value ?? '');
            setPage(1);
          }}
          placeholder={t('admin.form.selectCategory')}
          options={(categories.data ?? []).map((item) => ({ value: item.id, label: categoryName(item) }))}
          className="admin-toolbar__select admin-toolbar__select--wide"
        />
        <span className="admin-toolbar__total">{t('admin.products.total', { count: data?.total ?? 0 })}</span>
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
          columns={columns}
          dataSource={data?.items ?? []}
          loading={loading}
          scroll={{ x: 980 }}
          pagination={{
            current: page,
            pageSize: PAGE_SIZE,
            total: data?.total ?? 0,
            showSizeChanger: false,
            onChange: setPage,
          }}
          locale={{ emptyText: t('admin.dashboard.empty') }}
        />
      </div>
    </div>
  );
}
