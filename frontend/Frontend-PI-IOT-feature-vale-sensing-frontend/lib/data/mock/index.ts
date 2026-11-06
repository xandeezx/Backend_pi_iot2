/* Fonte MOCK: implementa DataSource com dados simulados (nenhuma função faz rede). */
import type { DataSource } from "../source";
import { getAdminDevice, getAdminOverview, getProfiles, getReport, getReportCatalog, listAdminDevices, listEvents, listUsers } from "./admin";
import { getProducerAlerts } from "./alerts";
import { getAnalyticsOverview, getCultureComparison, getDataQuality, getHistoricalAnalysis, getMarketOverview } from "./analytics";
import { getHarvestOutlook } from "./harvest";
import { getProducerClimate, getProducerHome } from "./producer";

export const mockDataSource: DataSource = {
  getProducerHome, getProducerClimate, getHarvestOutlook, getProducerAlerts,
  getAnalyticsOverview, getHistoricalAnalysis, getCultureComparison, getMarketOverview, getDataQuality,
  getAdminOverview, listAdminDevices, getAdminDevice, listUsers, getProfiles, listEvents, getReportCatalog, getReport,
};
