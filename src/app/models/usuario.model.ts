export interface Usuario {
  id: string;
  email: string;
  nome: string;
  cpf: string;
  telefone: string;
  tipoTelefone: 'CELULAR' | 'FIXO';
  dataNascimento?: string;
}

export interface CreateUsuarioDto {
  email: string;
  nome: string;
  cpf: string;
  telefone: string;
  tipoTelefone: 'CELULAR' | 'FIXO';
  dataNascimento?: string;
}

export interface UpdateUsuarioDto extends Partial<CreateUsuarioDto> {
  id: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
