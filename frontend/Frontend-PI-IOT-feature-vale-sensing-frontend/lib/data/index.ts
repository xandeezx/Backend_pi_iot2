/* Acesso da interface aos dados. Importe daqui; não importe lib/mock.ts nem lib/data/mock/* nas telas novas.
   As funcoes recebem DataContext e devolvem Envelope<T>; em modo API fazem consultas autenticadas via servidor Next. */
import type { HistoricalQuery } from "./contracts/analytics";
import type { DataContext } from "./contracts/common";
import { getDataSource } from "./source";

export * from "./contracts";
export { contextFromSearchParams, makeContext, mockNow, parseCulture, parsePeriod } from "./context";
export { resolveScenario, effectiveScenario, SCENARIOS } from "./scenario";
export { validateUserInput } from "./validation";
export { MOCK_NOW } from "./mock/clock";
export { getDataSource, type DataSource } from "./source";

// Produtor
export const getProducerHome = (ctx: DataContext) => getDataSource().getProducerHome(ctx);
export const getProducerClimate = (ctx: DataContext) => getDataSource().getProducerClimate(ctx);
export const getHarvestOutlook = (ctx: DataContext) => getDataSource().getHarvestOutlook(ctx);
export const getProducerAlerts = (ctx: DataContext) => getDataSource().getProducerAlerts(ctx);
// Analista
export const getAnalyticsOverview = (ctx: DataContext) => getDataSource().getAnalyticsOverview(ctx);
export const getHistoricalAnalysis = (ctx: DataContext, query?: HistoricalQuery) => getDataSource().getHistoricalAnalysis(ctx, query);
export const getCultureComparison = (ctx: DataContext) => getDataSource().getCultureComparison(ctx);
export const getMarketOverview = (ctx: DataContext) => getDataSource().getMarketOverview(ctx);
export const getDataQuality = (ctx: DataContext) => getDataSource().getDataQuality(ctx);
// Administrador
export const getAdminOverview = (ctx: DataContext) => getDataSource().getAdminOverview(ctx);
export const listAdminDevices = (ctx: DataContext) => getDataSource().listAdminDevices(ctx);
export const getAdminDevice = (ctx: DataContext, id: string) => getDataSource().getAdminDevice(ctx, id);
export const listUsers = (ctx: DataContext) => getDataSource().listUsers(ctx);
export const getProfiles = (ctx: DataContext) => getDataSource().getProfiles(ctx);
export const listEvents = (ctx: DataContext) => getDataSource().listEvents(ctx);
export const getReportCatalog = (ctx: DataContext) => getDataSource().getReportCatalog(ctx);
export const getReport = (ctx: DataContext, id: string) => getDataSource().getReport(ctx, id);
