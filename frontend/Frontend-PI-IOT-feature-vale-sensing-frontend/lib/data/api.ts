import type { DataSource } from './source';
import type { DataContext, Envelope } from './contracts/common';

import { fetchOperation } from './server';
async function operation<T>(name: string, ctx: DataContext, extra: Record<string, string> = {}): Promise<Envelope<T>> {
  return fetchOperation<T>(name, ctx.period || '7d', ctx.culture, extra);
}

export const apiDataSource: DataSource = {
  getProducerHome: ctx => operation('getProducerHome', ctx),
  getProducerClimate: ctx => operation('getProducerClimate', ctx),
  getHarvestOutlook: ctx => operation('getHarvestOutlook', ctx),
  getProducerAlerts: ctx => operation('getProducerAlerts', ctx),
  getAnalyticsOverview: ctx => operation('getAnalyticsOverview', ctx),
  getHistoricalAnalysis: (ctx, query) => operation('getHistoricalAnalysis', ctx, { variable: query?.variable || 'temperatura' }),
  getCultureComparison: ctx => operation('getCultureComparison', ctx),
  getMarketOverview: ctx => operation('getMarketOverview', ctx),
  getDataQuality: ctx => operation('getDataQuality', ctx),
  getAdminOverview: ctx => operation('getAdminOverview', ctx),
  listAdminDevices: ctx => operation('listAdminDevices', ctx),
  getAdminDevice: (ctx, id) => operation('getAdminDevice', ctx, { id }),
  listUsers: ctx => operation('listUsers', ctx),
  getProfiles: ctx => operation('getProfiles', ctx),
  listEvents: ctx => operation('listEvents', ctx),
  getReportCatalog: ctx => operation('getReportCatalog', ctx),
  getReport: (ctx, id) => operation('getReport', ctx, { id }),
};
