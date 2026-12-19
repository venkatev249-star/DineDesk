declare module "pg" {
  export interface PoolConfig {
    connectionString?: string;
    ssl?: boolean | { rejectUnauthorized?: boolean };
    max?: number;
    user?: string;
    password?: string;
    database?: string;
    host?: string;
  }

  export class Pool {
    constructor(config?: PoolConfig);
    query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
    end(): Promise<void>;
  }

  const pgDefault: {
    Pool: typeof Pool;
  };
  export default pgDefault;
}
