import WebSocket from 'ws';

const DERIV_WS_URL = process.env.DERIV_WS_URL || 'wss://ws.binaryws.com/websockets/v3';
const APP_ID = process.env.DERIV_APP_ID || '1089';

type MessageHandler = (data: Record<string, unknown>) => void;

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  timeout: ReturnType<typeof setTimeout>;
}

class DerivWebSocketClient {
  private ws: WebSocket | null = null;
  private messageHandlers = new Map<string, MessageHandler>();
  private pendingRequests = new Map<number, PendingRequest>();
  private subscriptions = new Map<string, MessageHandler>();
  private reqId = 1;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private apiToken: string | null = null;
  private authorized = false;
  private connectionPromise: Promise<void> | null = null;

  connect(apiToken: string): Promise<void> {
    this.apiToken = apiToken;

    if (this.ws?.readyState === WebSocket.OPEN && this.authorized) {
      return Promise.resolve();
    }

    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      const wsUrl = `${DERIV_WS_URL}?app_id=${APP_ID}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', async () => {
        try {
          await this.authorize(apiToken);
          await this.resubscribe();
          resolve();
        } catch (error) {
          reject(error);
        } finally {
          this.connectionPromise = null;
        }
      });

      this.ws.on('message', (raw: Buffer) => {
        try {
          const data = JSON.parse(raw.toString()) as Record<string, unknown>;
          const id = data.req_id as number | undefined;
          const msgType = data.msg_type as string | undefined;

          if (id && this.pendingRequests.has(id)) {
            const pending = this.pendingRequests.get(id);
            if (pending) {
              clearTimeout(pending.timeout);
              this.pendingRequests.delete(id);
              if (data.error) {
                pending.reject(data.error);
              } else {
                pending.resolve(data);
              }
            }
          }

          if (msgType && this.messageHandlers.has(msgType)) {
            this.messageHandlers.get(msgType)?.(data);
          }

          const subscription = data.subscription as Record<string, string> | undefined;
          if (subscription?.id) {
            this.subscriptions.get(subscription.id)?.(data);
          }
        } catch {
          // ignore parse errors
        }
      });

      this.ws.on('close', () => {
        this.authorized = false;
        this.connectionPromise = null;
        this.scheduleReconnect();
      });

      this.ws.on('error', (error) => {
        this.authorized = false;
        this.connectionPromise = null;
        reject(error);
      });
    });

    return this.connectionPromise;
  }

  private async authorize(token: string): Promise<void> {
    await this.send({ authorize: token });
    this.authorized = true;
  }

  private async resubscribe(): Promise<void> {
    // Re-authorize is handled in connect. Tick subscriptions can be restored here later.
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) {
      return;
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.apiToken) {
        this.connect(this.apiToken).catch(() => {
          // close handler keeps retry loop alive
        });
      }
    }, 5000);
  }

  send(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket not connected'));
        return;
      }

      const id = this.reqId++;
      const message = JSON.stringify({ ...payload, req_id: id });
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error('Request timeout'));
      }, 30000);

      this.pendingRequests.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timeout,
      });

      this.ws.send(message);
    });
  }

  onMessage(msgType: string, handler: MessageHandler) {
    this.messageHandlers.set(msgType, handler);
  }

  async subscribeTicks(symbol: string, handler: MessageHandler): Promise<string> {
    const response = await this.send({ ticks: symbol, subscribe: 1 });
    const subId = (response.subscription as Record<string, string> | undefined)?.id;

    if (!subId) {
      throw new Error('Failed to subscribe to ticks');
    }

    this.subscriptions.set(subId, handler);
    return subId;
  }

  async unsubscribeTicks(subscriptionId: string): Promise<void> {
    this.subscriptions.delete(subscriptionId);
    await this.send({ forget: subscriptionId });
  }

  async getBalance(): Promise<Record<string, unknown>> {
    const response = await this.send({ balance: 1 });
    return (response.balance as Record<string, unknown> | undefined) ?? {};
  }

  async getPortfolio(): Promise<Record<string, unknown>[]> {
    const response = await this.send({ portfolio: 1 });
    return ((response.portfolio as Record<string, unknown[]> | undefined)?.contracts as Record<string, unknown>[] | undefined) ?? [];
  }

  async getProfitTable(limit = 25): Promise<Record<string, unknown>[]> {
    const response = await this.send({ profit_table: 1, limit });
    return ((response.profit_table as Record<string, unknown[]> | undefined)?.transactions as Record<string, unknown>[] | undefined) ?? [];
  }

  async buyContract(params: {
    symbol: string;
    contractType: string;
    amount: number;
    duration: number;
    durationUnit: string;
    basis: string;
  }): Promise<Record<string, unknown>> {
    const proposal = await this.send({
      proposal: 1,
      amount: params.amount,
      basis: params.basis,
      contract_type: params.contractType,
      currency: 'USD',
      duration: params.duration,
      duration_unit: params.durationUnit,
      symbol: params.symbol,
    });

    const proposalId = (proposal.proposal as Record<string, unknown> | undefined)?.id as string | undefined;
    if (!proposalId) {
      throw new Error('Failed to get proposal');
    }

    const result = await this.send({ buy: proposalId, price: params.amount });
    return (result.buy as Record<string, unknown> | undefined) ?? {};
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.ws?.close();
    this.ws = null;
    this.authorized = false;
    this.connectionPromise = null;
  }
}

const clients = new Map<string, DerivWebSocketClient>();

export function getDerivClient(token: string): DerivWebSocketClient {
  if (!clients.has(token)) {
    clients.set(token, new DerivWebSocketClient());
  }

  return clients.get(token)!;
}

export { DerivWebSocketClient };
