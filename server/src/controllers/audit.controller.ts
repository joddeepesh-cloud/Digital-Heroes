import { Request, Response } from 'express';
import { AuditService } from '../services/audit.service';
import { validateAuditRequest } from '../validators/audit.validator';
import { HttpClientError } from '../utils/http-client';

const auditService = new AuditService();

export async function auditController(req: Request, res: Response): Promise<void> {
  try {
    const validationResult = validateAuditRequest(req.body);

    if (!validationResult.success) {
      const errorMessages = validationResult.error.errors.map(err => err.message).join(', ');
      res.status(400).json({
        success: false,
        error: errorMessages,
      });
      return;
    }

    const { url } = validationResult.data;
    const report = await auditService.performAudit(url);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error: any) {
    if (error instanceof HttpClientError) {
      res.status(error.status || 400).json({
        success: false,
        error: error.message,
        code: error.code,
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: error.message || 'An unexpected error occurred during page audit.',
      code: 'INTERNAL_SERVER_ERROR',
    });
  }
}
