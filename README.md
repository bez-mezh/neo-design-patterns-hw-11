# neo-design-patterns-hw-11

GoIT Neoversity — Design Patterns. Homework 11: Chain of Responsibility + Mediator.

## Patterns

### Chain of Responsibility — `src/chain/`
Each record type has its own chain of handlers built by a factory function:
- `AccessLogChain`: TimestampParser → UserIdValidator → IpValidator
- `TransactionChain`: TimestampParser → AmountParser → CurrencyNormalizer
- `SystemErrorChain`: TimestampParser → LevelValidator → MessageTrimmer

Each handler calls `process()` and passes the (possibly transformed) record to the next handler.
If validation fails, the handler throws an Error — caught in `main.ts` and routed to `onRejected`.

### Mediator — `src/mediator/`
`ProcessingMediator` routes processed records to the correct writer without `main.ts` knowing anything about file formats:
- `onSuccess(record)` → delegates to the matching writer by `record.type`
- `onRejected(record, error)` → delegates to `RejectedWriter`
- `finalize()` → flushes all writers to disk and prints the summary

## How to add a new record type

1. Add the type to `DataRecord.ts`
2. Create handlers in `src/chain/handlers/`
3. Create a chain builder in `src/chain/chains/NewTypeChain.ts`
4. Create a writer in `src/mediator/writers/NewTypeWriter.ts`
5. Register in `handlerMap` in `main.ts` and pass the writer to `ProcessingMediator`

## Run

```bash
npm install
npx ts-node src/main.ts
```

Output files are saved to `src/output/`:
- `access_logs.json` — valid access log records
- `transactions.csv` — valid transactions
- `errors.jsonl` — valid system errors
- `rejected.jsonl` — records that failed validation
