export type User = {
  id: string;
  email: string;
  username: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
};

export type Todo = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type TodoInput = {
  title: string;
  content: string;
};

export type UpdateTodoInput = TodoInput & {
  is_completed: boolean;
};

export type ApiErrorBody = {
  error?: string;
};
