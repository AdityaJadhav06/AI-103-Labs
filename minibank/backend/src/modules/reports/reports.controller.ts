import { Request, Response, NextFunction } from 'express';
import { ReportsService } from './reports.service.js';
import { sendSuccess } from '../../utils/response.js';

const reportsService = new ReportsService();

export class ReportsController {
  async getDashboardMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const metrics = await reportsService.getDashboardMetrics(tenantId);
      sendSuccess(res, metrics);
    } catch (err) {
      next(err);
    }
  }

  async getMonthlyVolume(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const volume = await reportsService.getMonthlyVolume(tenantId);
      sendSuccess(res, volume);
    } catch (err) {
      next(err);
    }
  }

  async downloadStatementPdf(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const accountId = Number(req.params.accountId || req.query.accountId);
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const pdfBuffer = await reportsService.generateStatementPdf(tenantId, accountId, startDate, endDate, req.customer?.customer_id);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="statement-${accountId}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  }

  async downloadTransactionsExcel(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.tenantId!;
      const accountId = req.query.accountId ? Number(req.query.accountId) : undefined;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const excelBuffer = await reportsService.generateTransactionsExcel(tenantId, accountId, startDate, endDate);

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="transactions-report.xlsx"`);
      res.send(excelBuffer);
    } catch (err) {
      next(err);
    }
  }
}
