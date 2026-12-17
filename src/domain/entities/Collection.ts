export default interface Collection {
  id: string;
  name: string;
  icon?: string; // path
  description?: string;
  tagIds: string[];
  createdAt: Date;
  updatedAt: Date;
}
