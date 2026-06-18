import { AbstractHandler } from '../AbstractHandler';
import { DataRecord } from '../../models/DataRecord';

export class TimestampParser extends AbstractHandler {
  protected process(record: DataRecord): DataRecord {
    if (!record.timestamp) throw new Error("Missing required field 'timestamp'");
    const ts = new Date(record.timestamp);
    if (isNaN(ts.getTime())) throw new Error(`Invalid timestamp: ${record.timestamp}`);
    return { ...record, timestamp: ts.toISOString() };
  }
}
