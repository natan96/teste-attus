import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, delay, map, tap } from 'rxjs/operators';
import {
  CreateUsuarioDto,
  PaginatedResponse,
  UpdateUsuarioDto,
  Usuario,
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private usuarios = signal<Usuario[]>([
    {
      id: '1',
      email: 'giana.sandrini@attus.com.br',
      nome: 'Giana Sandrini',
      cpf: '12345678909',
      telefone: '51999999999',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '2',
      email: 'joao.silva@attus.com.br',
      nome: 'João Silva',
      cpf: '11144477735',
      telefone: '51988888888',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '3',
      email: 'maria.santos@attus.com.br',
      nome: 'Maria Santos',
      cpf: '00000000191',
      telefone: '5133334444',
      tipoTelefone: 'FIXO',
    },
    {
      id: '4',
      email: 'pedro.oliveira@attus.com.br',
      nome: 'Pedro Oliveira',
      cpf: '71515341836',
      telefone: '47997776666',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '5',
      email: 'ana.costa@attus.com.br',
      nome: 'Ana Costa',
      cpf: '16381802880',
      telefone: '48987654321',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '6',
      email: 'carlos.souza@attus.com.br',
      nome: 'Carlos Souza',
      cpf: '80188989870',
      telefone: '5134567890',
      tipoTelefone: 'FIXO',
    },
    {
      id: '7',
      email: 'juliana.alves@attus.com.br',
      nome: 'Juliana Alves',
      cpf: '80188989870',
      telefone: '54998765432',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '8',
      email: 'roberto.pereira@attus.com.br',
      nome: 'Roberto Pereira',
      cpf: '75512797840',
      telefone: '51981234567',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '9',
      email: 'fernanda.lima@attus.com.br',
      nome: 'Fernanda Lima',
      cpf: '01043756809',
      telefone: '4732345678',
      tipoTelefone: 'FIXO',
    },
    {
      id: '10',
      email: 'lucas.martins@attus.com.br',
      nome: 'Lucas Martins',
      cpf: '29062158803',
      telefone: '48996543210',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '11',
      email: 'patricia.rodrigues@attus.com.br',
      nome: 'Patrícia Rodrigues',
      cpf: '85479518810',
      telefone: '51993216547',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '12',
      email: 'rafael.gomes@attus.com.br',
      nome: 'Rafael Gomes',
      cpf: '62296938876',
      telefone: '5435678901',
      tipoTelefone: 'FIXO',
    },
    {
      id: '13',
      email: 'camila.ferreira@attus.com.br',
      nome: 'Camila Ferreira',
      cpf: '11122233396',
      telefone: '51984567890',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '14',
      email: 'bruno.carvalho@attus.com.br',
      nome: 'Bruno Carvalho',
      cpf: '42703974892',
      telefone: '47992345678',
      tipoTelefone: 'CELULAR',
    },
    {
      id: '15',
      email: 'amanda.barbosa@attus.com.br',
      nome: 'Amanda Barbosa',
      cpf: '92952939837',
      telefone: '4833456789',
      tipoTelefone: 'FIXO',
    },
  ]);

  private loading = signal<boolean>(false);
  private error = signal<string | null>(null);

  // Expor signals como readonly
  readonly usuarios$ = this.usuarios.asReadonly();
  readonly loading$ = this.loading.asReadonly();
  readonly error$ = this.error.asReadonly();

  getUsuarios(): Observable<Usuario[]> {
    this.loading.set(true);
    this.error.set(null);

    return of(this.usuarios()).pipe(
      delay(500), // Simula latência de rede
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao carregar usuários');
        return throwError(() => err);
      }),
    );
  }

  getUsuarioById(id: string): Observable<Usuario | undefined> {
    this.loading.set(true);
    this.error.set(null);

    return of(this.usuarios().find((u) => u.id === id)).pipe(
      delay(300),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao buscar usuário');
        return throwError(() => err);
      }),
    );
  }

  createUsuario(dto: CreateUsuarioDto): Observable<Usuario> {
    this.loading.set(true);
    this.error.set(null);

    const novoUsuario: Usuario = {
      id: Date.now().toString(),
      ...dto,
    };

    return of(novoUsuario).pipe(
      delay(500),
      tap((usuario) => {
        this.usuarios.update((usuarios) => [...usuarios, usuario]);
        this.loading.set(false);
      }),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao criar usuário');
        return throwError(() => err);
      }),
    );
  }

  updateUsuario(dto: UpdateUsuarioDto): Observable<Usuario> {
    this.loading.set(true);
    this.error.set(null);

    return of(dto).pipe(
      delay(500),
      map((dados) => {
        const index = this.usuarios().findIndex((u) => u.id === dados.id);
        if (index === -1) {
          throw new Error('Usuário não encontrado');
        }

        const usuarioAtualizado = { ...this.usuarios()[index], ...dados };
        this.usuarios.update((usuarios) => {
          const novosUsuarios = [...usuarios];
          novosUsuarios[index] = usuarioAtualizado;
          return novosUsuarios;
        });

        return usuarioAtualizado;
      }),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao atualizar usuário');
        return throwError(() => err);
      }),
    );
  }

  deleteUsuario(id: string): Observable<void> {
    this.loading.set(true);
    this.error.set(null);

    return of(void 0).pipe(
      delay(500),
      tap(() => {
        this.usuarios.update((usuarios) => usuarios.filter((u) => u.id !== id));
        this.loading.set(false);
      }),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao deletar usuário');
        return throwError(() => err);
      }),
    );
  }

  searchUsuarios(termo: string): Observable<Usuario[]> {
    return of(this.usuarios()).pipe(
      delay(300),
      map((usuarios) => usuarios.filter((u) => u.nome.toLowerCase().includes(termo.toLowerCase()))),
    );
  }

  getUsuariosPaginados(
    page: number = 0,
    pageSize: number = 5,
    searchTerm: string = '',
  ): Observable<PaginatedResponse<Usuario>> {
    this.loading.set(true);
    this.error.set(null);

    return of(this.usuarios()).pipe(
      delay(500), // Simula latência de rede
      map((usuarios) => {
        // Aplica filtro de busca se houver
        let filteredUsuarios = searchTerm
          ? usuarios.filter((u) => u.nome.toLowerCase().includes(searchTerm.toLowerCase()))
          : usuarios;

        const total = filteredUsuarios.length;

        // Aplica paginação
        const startIndex = page * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedData = filteredUsuarios.slice(startIndex, endIndex);

        return {
          data: paginatedData,
          total,
          page,
          pageSize,
        };
      }),
      tap(() => this.loading.set(false)),
      catchError((err) => {
        this.loading.set(false);
        this.error.set('Erro ao carregar usuários');
        return throwError(() => err);
      }),
    );
  }

  verificarCpfDuplicado(cpf: string, usuarioId?: string): Observable<boolean> {
    return of(cpf).pipe(
      delay(300), // Simula latência de rede
      map(() => {
        const cpfSemMascara = cpf.replace(/\D/g, '');
        const usuarioExistente = this.usuarios().find(
          (u) => u.cpf === cpfSemMascara && u.id !== usuarioId,
        );
        return !!usuarioExistente;
      }),
    );
  }
}
