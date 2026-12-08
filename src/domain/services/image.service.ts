export default interface ImageService {
  save(file: Blob): Promise<string>;
  get(path: string): Promise<string | null>;
  delete(path: string): Promise<void>;
}
