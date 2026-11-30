# LabReserve — Sistema de Reserva de Laboratórios

Projeto acadêmico desenvolvido para a atividade de criação de um site que atenda a uma necessidade de outro curso. A proposta é facilitar a consulta e a reserva de laboratórios utilizados em atividades acadêmicas de Engenharia.

## Integrante

- **Aluno:** Guilherme Henrique de Sá Silva
- **Matrícula:** 01924729
- **Equipe:** Individual (1 integrante)

## Objetivo

Centralizar a consulta de laboratórios e o agendamento de horários em uma interface simples. O sistema utiliza laboratórios fictícios e dados de demonstração.

## Funcionalidades

- Visualização geral de laboratórios e reservas.
- Consulta e pesquisa de laboratórios.
- Criação de reservas com aprovação automática quando o horário está livre.
- Bloqueio de reservas duplicadas para o mesmo laboratório, data e horário.
- Consulta e cancelamento de reservas.
- Perfil administrativo demonstrativo para cadastrar e excluir laboratórios.
- Layout adaptável para computador e celular.
- Armazenamento local dos dados com `localStorage`.

## Tecnologias

- HTML5
- CSS3
- JavaScript
- `localStorage` para persistência local no navegador

## Como executar

1. Baixe ou extraia os arquivos do projeto.
2. Abra a pasta `LabReserve`.
3. Abra o arquivo `index.html` em um navegador.

Não é necessário instalar dependências ou executar um servidor para testar a versão demonstrativa.

## Como testar

1. Abra o site e escolha um perfil no seletor superior.
2. Acesse **Nova reserva**, informe nome, laboratório, data, horário e finalidade.
3. Confirme a reserva. Se o horário estiver livre, ela será aprovada automaticamente.
4. Tente reservar o mesmo laboratório no mesmo horário para verificar o bloqueio de conflito.
5. Acesse **Minhas reservas** para consultar ou cancelar um agendamento.
6. Selecione o perfil **Administrador** para cadastrar laboratórios e consultar as reservas.

## Observações e limitações

Este é um protótipo acadêmico de front-end. A seleção de perfil serve apenas para demonstrar as telas e não representa autenticação real. Os dados ficam armazenados somente no navegador em que o site foi utilizado, não são compartilhados entre usuários ou dispositivos e podem ser apagados ao limpar os dados do navegador. Para uso institucional real, seria necessário implementar backend, banco de dados e autenticação com controle de acesso.

## Identificação para entrega

**Aluno:** Guilherme Henrique de Sá Silva  
**Matrícula:** 01924729  
**Integrantes:** 1 — projeto individual.

