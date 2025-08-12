export type User = {
  id: number;
  name: string;
  email: string;
  created_at: string; // ISO string
};

export type NewUser = {
  name: string;
  email: string;
};

export type UpdateUser = Partial<NewUser>;
