import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useApi } from '../../hooks/useApi';
import { useLocalized } from '../../hooks/useLocalized';
import { getStats } from '../../services/admin.service';
import type { Product } from '../../types';
import { formatDate, formatPrice } from '../../utils/format';
import { assetUrl } from '../../services/api';
import {
  ArrowRight,
  Eye,
  Factory,
  Grid,
  Plus,
  Shield,
  Sparkles,
} from '../../components/Icons';

export default function Dashboard() {
  const { t } = useTranslation();
  const { locale, productName, categoryName } = useLocalized();
  const { data, loading, error, reload } = useApi(() => getStats(), []);

  const cards = [
    { key: 'totalProducts', value: data?.products.total ?? 0, icon: Grid, to: '/admin/products' },
    { key: 'activeProducts', value: data?.products.active ?? 0, icon: Shield, to: '/admin/products' },
    { key: 'inactiveProducts', value: data?.products.inactive ?? 0, icon: Factory, to: '/admin/products' },
    { key: 'categories', value: data?.categories.total ?? 0, icon: Sparkles, to: '/admin/categories' },
    { key: 'outOfStock', value: data?.products.outOfStock ?? 0, icon: Eye, to: '/admin/products' },
    { key: 'totalViews', value: data?.views ?? 0, icon: Eye, to: '/admin/products' },
  ];

  const columns: ColumnsType<Product> = [
    {
      title: t('admin.dashboard.product'),
      dataIndex: 'slug',
      key: 'product',
      render: (_value, record) => {
        const primary = record.images[0];
        return (
          <div className="admin-product-cell">
            <span className="admin-product-cell__img">
              <img src={assetUrl(primary?.url)} alt={productName(record)} loading="lazy" />
            </span>
            <span>
              <strong>{productName(record)}</strong>
              <em>{record.slug}</em>
            </span>
          </div>
        );
      },
    },
    {
      title: t('admin.dashboard.category'),
      key: 'category',
      render: (_value, record) => categoryName(record.category) || '—',
    },
    {
      title: t('admin.dashboard.price'),
      dataIndex: 'price',
      key: 'price',
      render: (value: number) => <span className="admin-price">{formatPrice(value)}</span>,
    },
    {
      title: t('admin.dashboard.status'),
      key: 'status',
      render: (_value, record) =>
        record.isActive ? (
          <Tag color={record.inStock ? 'green' : 'orange'}>{record.inStock ? t('admin.products.active') : t('admin.products.outOfStock')}</Tag>
        ) : (
          <Tag>{t('admin.products.inactive')}</Tag>
        ),
    },
    {
      title: t('admin.dashboard.updated'),
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (value: string) => formatDate(value, locale),
    },
    {
      title: '',
      key: 'actions',
      render: (_value, record) => (
        <Link to={`/admin/products/${record.id}`} className="admin-table-link">
          {t('common.edit')}
          <ArrowRight size={14} />
        </Link>
      ),
    },
  ];

  const maxCategory = Math.max(1, ...(data?.categoryBreakdown.map((item) => item.productCount) ?? [1]));

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <span className="eyebrow">{t('admin.nav.dashboard')}</span>
          <h1>{t('admin.dashboard.title')}</h1>
          <p>{t('admin.dashboard.subtitle')}</p>
        </div>
        <Link to="/admin/products/new" className="btn btn--primary">
          <Plus size={17} />
          {t('admin.products.add')}
        </Link>
      </div>

      {error ? (
        <div className="admin-error">
          <p>{t('common.errorText')}</p>
          <button type="button" className="btn btn--sm" onClick={reload}>
            {t('common.retry')}
          </button>
        </div>
      ) : null}

      <div className="admin-stats">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link to={card.to} className="admin-stat" key={card.key}>
              <span className="admin-stat__icon">
                <Icon size={20} />
              </span>
              <span className="admin-stat__value">{loading ? '—' : card.value}</span>
              <span className="admin-stat__label">{t(`admin.dashboard.${card.key}`)}</span>
            </Link>
          );
        })}
      </div>

      <div className="admin-panels">
        <div className="admin-panel">
          <div className="admin-panel__head">
            <h2>{t('admin.dashboard.recent')}</h2>
            <Link to="/admin/products" className="admin-table-link">
              {t('admin.dashboard.viewAll')}
              <ArrowRight size={14} />
            </Link>
          </div>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={data?.recentProducts ?? []}
            loading={loading}
            pagination={false}
            size="middle"
            scroll={{ x: 720 }}
            locale={{ emptyText: t('admin.dashboard.empty') }}
          />
        </div>

        <div className="admin-panel admin-panel--breakdown">
          <div className="admin-panel__head">
            <h2>{t('admin.dashboard.byCategory')}</h2>
            <Link to="/admin/categories" className="admin-table-link">
              {t('admin.nav.categories')}
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="admin-breakdown">
            {(data?.categoryBreakdown ?? []).map((category) => (
              <div className="admin-breakdown__row" key={category.id}>
                <div className="admin-breakdown__top">
                  <span>{category.name}</span>
                  <em>{category.productCount}</em>
                </div>
                <div className="admin-breakdown__bar">
                  <span style={{ width: `${(category.productCount / maxCategory) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
