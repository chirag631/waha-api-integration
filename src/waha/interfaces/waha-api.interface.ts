// generated-with-ai
export interface WahaSessionConfig {
  name: string;
  engine?: 'WEBJS' | 'NOWEB' | 'VENOM';
  webhooks?: {
    url: string;
    events: string[];
  }[];
}

export interface WahaSessionResponse {
  name: string;
  status: 'STOPPED' | 'STARTING' | 'SCAN_QR_CODE' | 'WORKING' | 'FAILED';
  config?: any;
  me?: {
    id: string;
    pushName: string;
  };
  engine?: string;
}

export interface WahaQrCodeResponse {
  name: string;
  qr: string;
}

export interface WahaMessageRequest {
  chatId: string;
  text: string;
  session?: string;
}

export interface WahaMessageResponse {
  id: string;
  timestamp: number;
  from: string;
  fromMe: boolean;
  to: string;
  body: string;
  hasMedia: boolean;
}

export interface WahaHealthResponse {
  status: 'ok' | 'error' | 'mock';
  version?: string;
  engine?: string;
  message?: string;
  timestamp?: string;
}

export interface WahaWebhookPayload {
  event: string;
  session: string;
  payload: any;
}
