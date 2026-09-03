/**
 * Client-side Graftcode call to remote user ProductFacade (Hypertube over WS).
 * Replaces the original Nest ClientProxy.emit to RabbitMQ user_queue.
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { RuntimeBridge, WsConnectionData } = require('hypertube-nodejs-sdk');

export class ProductGraftClient {
  private readonly host: string;
  private facade: any;

  constructor(host?: string) {
    this.host =
      host || process.env.USER_GRAFT_HOST || 'ws://127.0.0.1:25080/ws';
  }

  private async facadeCtx(): Promise<any> {
    if (!this.facade) {
      this.facade = await RuntimeBridge.webSocket(new WsConnectionData(this.host))
        .nodejs()
        .getType('ProductFacade')
        .execute();
    }
    return this.facade;
  }

  async hostPid(): Promise<number> {
    const value = (
      await (await this.facadeCtx()).invokeStaticMethod('hostPid').execute()
    ).getValue();
    return Number(value);
  }

  async productCreated(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): Promise<string> {
    const f = await this.facadeCtx();
    return String(
      (
        await f
          .invokeStaticMethod(
            'productCreated',
            id,
            name,
            description,
            imagePath,
            likes,
          )
          .execute()
      ).getValue(),
    );
  }

  async productUpdated(
    id: number,
    name: string,
    description: string,
    imagePath: string,
    likes: number,
  ): Promise<string> {
    const f = await this.facadeCtx();
    return String(
      (
        await f
          .invokeStaticMethod(
            'productUpdated',
            id,
            name,
            description,
            imagePath,
            likes,
          )
          .execute()
      ).getValue(),
    );
  }

  async productDeleted(id: number): Promise<string> {
    const f = await this.facadeCtx();
    return String(
      (await f.invokeStaticMethod('productDeleted', id).execute()).getValue(),
    );
  }
}
