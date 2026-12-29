import { db, type PrintJobAuditRecord } from '#shared/lib/index.ts';

export async function createPrintJob(record: PrintJobAuditRecord): Promise<PrintJobAuditRecord> {
  await db.printJobs.put(record);
  return record;
}

export async function updatePrintJob(
  id: string,
  patch: Partial<PrintJobAuditRecord>,
): Promise<void> {
  await db.printJobs.update(id, patch);
}

export async function listRecentPrintJobs(limit = 40): Promise<PrintJobAuditRecord[]> {
  return db.printJobs.orderBy('requestedAt').reverse().limit(limit).toArray();
}
