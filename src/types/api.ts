export type Source = {
  citationId: string;
  chunkId: string;
  source: string;
  page: number;
};

export type PresignResponse = { objectKey: string; signedURL: string };

export type UploadCompleteResponse = {
  message: string;
  metaData: {
    ContentLength: number;
    ContentType?: string;
    ETag?: string;
    jobId: string;
  };
};

export type IngestResponse = { message: string; pageCount: number };

export type StreamQueryHandlers = {
  onSources: (sources: Source[]) => void;
  onToken: (token: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
};
