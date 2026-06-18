import { DataRecord } from '../models/DataRecord';
import { AccessLogWriter } from './writers/AccessLogWriter';
import { TransactionWriter } from './writers/TransactionWriter';
import { ErrorLogWriter } from './writers/ErrorLogWriter';
import { RejectedWriter } from './writers/RejectedWriter';

export class ProcessingMediator {
  private writerMap: Record<string, any>;
  private rejectedWriter: RejectedWriter;
  private successCount = 0;
  private rejectedCount = 0;

  constructor(
    accessLogWriter: AccessLogWriter,
    transactionWriter: TransactionWriter,
    errorLogWriter: ErrorLogWriter,
    rejectedWriter: RejectedWriter
  ) {
    this.writerMap = {
      access_log: accessLogWriter,
      transaction: transactionWriter,
      system_error: errorLogWriter,
    };
    this.rejectedWriter = rejectedWriter;
  }

  onSuccess(record: DataRecord): void {
    this.writerMap[record.type].write(record);
    this.successCount++;
  }

  onRejected(original: DataRecord, error: string): void {
    this.rejectedWriter.write(original, error);
    this.rejectedCount++;
  }

  async finalize(total: number): Promise<void> {
    await Promise.all([
      ...Object.values(this.writerMap).map((w: any) => w.finalize()),
      this.rejectedWriter.finalize(),
    ]);
    console.log(`[INFO] Завантажено записів: ${total}`);
    console.log(`[INFO] Успішно оброблено: ${this.successCount}`);
    console.log(`[WARN] Відхилено з помилками: ${this.rejectedCount}`);
    console.log('[INFO] Звіт збережено у директорії src/output/');
  }
}
