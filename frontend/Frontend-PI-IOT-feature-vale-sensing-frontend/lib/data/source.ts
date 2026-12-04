/* Ponto unico de escolha: modo API consulta o Express autenticado; modo mock usa fixtures.
   Falhas da API nao causam fallback silencioso para dados demonstrativos. */
import type { AdminDevice, AdminDeviceSummary, AdminEvent, AdminOverview, ProfileInfo, Report, ReportCatalogItem, UserRecord } from "./contracts/admin";
import type { AnalyticsOverview, CultureComparison, DataQuality, HistoricalAnalysis, HistoricalQuery, MarketOverview } from "./contracts/analytics";
import type { ProducerAlerts } from "./contracts/alerts";
import type { ProducerClimate } from "./contracts/climate";
import type { DataContext, Envelope } from "./contracts/common";
import type { HarvestOutlook } from "./contracts/harvest";
import type { ProducerHome } from "./contracts/property";
import { mockDataSource } from "./mock";
import { apiDataSource } from './api';

type Op<T> = (ctx: DataContext) => Promise<Envelope<T>>;
export interface DataSource {
  getProducerHome: Op<ProducerHome>;
  getProducerClimate: Op<ProducerClimate>;
  getHarvestOutlook: Op<HarvestOutlook>;
  getProducerAlerts: Op<ProducerAlerts>;
  getAnalyticsOverview: Op<AnalyticsOverview>;
  getHistoricalAnalysis: (ctx: DataContext, query?: HistoricalQuery) => Promise<Envelope<HistoricalAnalysis>>;
  getCultureComparison: Op<CultureComparison>;
  getMarketOverview: Op<MarketOverview>;
  getDataQuality: Op<DataQuality>;
  getAdminOverview: Op<AdminOverview>;
  listAdminDevices: Op<AdminDeviceSummary[]>;
  getAdminDevice: (ctx: DataContext, id: string) => Promise<Envelope<AdminDevice>>;
  listUsers: Op<UserRecord[]>;
  getProfiles: Op<ProfileInfo[]>;
  listEvents: Op<AdminEvent[]>;
  getReportCatalog: Op<ReportCatalogItem[]>;
  getReport: (ctx: DataContext, id: string) => Promise<Envelope<Report>>;
}

export function getDataSource(): DataSource {
  return process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? apiDataSource : mockDataSource;
}
