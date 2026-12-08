export interface TagResolver {
  execute(names: string[]): Promise<string[]>;
}
