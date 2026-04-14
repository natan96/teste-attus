# Desafio Attus - Aplicação Angular

Sistema de gestão de usuários desenvolvido com Angular 21.0.0 usando práticas modernas de desenvolvimento.

## Tecnologias Utilizadas

- **Angular 21.0.0** - Framework web moderno
- **Angular Material 21.2.6** - Biblioteca de componentes UI
- **RxJS 7.8.0** - Programação reativa
- **TypeScript 5.9.2** - Superset JavaScript tipado
- **Jest 30.3.0** - Framework de testes
- **NgxMask** - Biblioteca para máscaras de input (CPF, telefone)
- **SCSS** - Pré-processador CSS

## Funcionalidades

### Implementadas

1. **Listagem de Usuários**
   - MatTable do Angular Material para exibição de dados
   - Colunas: ícone de usuário, nome, email e ações
   - Busca com debounce de 300ms
   - Estados de loading e erro
   - Interface responsiva
   - Paginação server-side (simula API real)
   - Opções de itens por página: 10, 20, 50
   - 15 usuários de exemplo com dados válidos
   - Traduções em português para o paginator

2. **Cadastro de Usuários**
   - Modal (MatDialog) com 800px de largura
   - Botão de fechar (X) no header do modal
   - Formulário reativo
   - Validação de e-mail, CPF e telefone
   - Validação assíncrona de CPF duplicado
   - Máscara automática para CPF e telefone
   - Seleção de tipo de telefone (Celular/Fixo)
   - Mensagem informativa sobre envio de senha
   - Botão desabilitado para formulário inválido

3. **Edição de Usuários**
   - Mesmo modal do cadastro, preenchido automaticamente
   - CPF do próprio usuário não é considerado duplicado
   - Todas as validações do cadastro aplicadas

4. **Validações Customizadas**
   - E-mail com formato correto
   - CPF válido com dígitos verificadores
   - CPF duplicado (validação assíncrona que verifica se o CPF já está cadastrado)
   - Telefone com DDD válido e formato correto

## Como Executar

### Pré-requisitos

- Node.js 18+ ou 20+
- npm 9+

### Instalação e Execução

```powershell
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm start

# Acessar aplicação
# http://localhost:4200
```

### Testes

`powershell

# Rodar todos os testes

npm test

# Rodar com coverage

npm run test:coverage
`

### Build de Produção

`powershell
npm run build
`

## Requisitos Técnicos Atendidos

- Angular 17+ (21.0.0)
- Angular Material
- Signals para gerenciamento de estado
- RxJS com múltiplos operadores (debounceTime, switchMap, catchError, distinctUntilChanged, delay, of, throwError, map)
- Componentes standalone
- Subscriptions gerenciadas sem memory leaks (takeUntilDestroyed)
- Cobertura de testes: **85.76% statements, 77.77% branches, 76.38% functions, 86.71% lines**
- Jest como framework de testes
- 57 testes passando

## Práticas Modernas Angular

- **inject()** em vez de constructor
- **Standalone components**
- **Signals** para reatividade
- **takeUntilDestroyed()** para gerenciamento de subscriptions
- **Paginação server-side** com metadata (total, page, pageSize)
- **Validadores assíncronos** para verificações em tempo real

## Operadores RxJS

1. debounceTime - Busca com delay
2. distinctUntilChanged - Evita buscas duplicadas
3. switchMap - Cancela requisições anteriores
4. catchError - Tratamento de erros
5. takeUntilDestroyed - Gerenciamento de subscriptions
6. delay - Simulação de latência
7. of - Observables síncronos
8. throwError - Observables com erro
9. map - Transformação de dados

## Validação de CPF Duplicado

Implementada validação assíncrona que previne o cadastro de CPFs duplicados no sistema:

- **Validador assíncrono** que consulta o serviço durante a digitação
- **Delay de 300ms** para evitar requisições excessivas
- **Permite edição** do próprio usuário (não considera seu CPF como duplicado)
- **Remove máscara** automaticamente para comparação
- **Mensagem específica**: "CPF já cadastrado no sistema"

**Implementação:**

```typescript
// Service
verificarCpfDuplicado(cpf: string, usuarioId?: string): Observable<boolean> {
  return of(cpf).pipe(
    delay(300),
    map(() => {
      const cpfSemMascara = cpf.replace(/\D/g, '');
      const usuarioExistente = this.usuarios().find(
        (u) => u.cpf === cpfSemMascara && u.id !== usuarioId,
      );
      return !!usuarioExistente;
    }),
  );
}

// Validador customizado
private cpfDuplicadoValidator(): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) return of(null);

    const usuarioId = this.data?.id;
    return this.usuarioService.verificarCpfDuplicado(control.value, usuarioId).pipe(
      map((duplicado) => (duplicado ? { cpfDuplicado: true } : null)),
    );
  };
}
```

## Bibliotecas de Terceiros

### NgxMask

Biblioteca utilizada para aplicar máscaras de formatação nos campos de entrada:

- **CPF**: Formato `000.000.000-00` aplicado automaticamente
- **Telefone Celular**: Formato `(00) 00000-0000` com 11 dígitos
- **Telefone Fixo**: Formato `(00) 0000-0000` com 10 dígitos

**Vantagens:**

- Máscaras dinâmicas que se adaptam ao tipo de telefone selecionado
- Código declarativo e limpo no template
- Melhor experiência do usuário com copy/paste
- Reduz código customizado de formatação

**Configuração:**

```typescript
// app.config.ts
import { provideNgxMask } from 'ngx-mask';

export const appConfig: ApplicationConfig = {
  providers: [
    // ... outros providers
    provideNgxMask(),
  ],
};
```

**Uso no template:**

```html
<input matInput formControlName="cpf" mask="000.000.000-00" [showMaskTyped]="true" />

<input matInput formControlName="telefone" [mask]="telefoneMask()" [showMaskTyped]="true" />
```

## Design Fiel ao Protótipo

- Header cinza escuro (#5E5E5E)
- Fundo cinza claro (#F0F0F0)
- Cards brancos com sombra (#C6C6C6)
- Botão FAB vermelho (#E53935)
- Tipografia Roboto

## Autor

Desenvolvido como parte do desafio técnico Attus.
