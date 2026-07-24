import { fetchUrl } from '../utils/http-client';
import { parseHtml, AuditMetrics } from '../utils/html-parser';

export interface AuditReport extends AuditMetrics {
  status: number;
  responseTimeMs: number;
  finalUrl: string;
}

export class AuditService {
  public async performAudit(url: string): Promise<AuditReport> {
    const fetchResult = await fetchUrl(url);
    const parsedMetrics = parseHtml(fetchResult.data);

    return {
      status: fetchResult.status,
      responseTimeMs: fetchResult.responseTimeMs,
      finalUrl: fetchResult.finalUrl,
      ...parsedMetrics,
    };
  }
}
