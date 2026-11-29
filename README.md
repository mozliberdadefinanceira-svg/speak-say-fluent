# Speak Say Fluent

Criar o aplicativo NanoLingo com design limpo, simples e moderno, baseado na seguinte especificação e decisões:

1. O QUE É O NANOLINGO:
Aplicativo web progressivo (PWA), interativo e offline-first de aprendizagem de inglês do zero ao dia a dia, focado em microfone e voz nativa do dispositivo (Web Speech API para falar e ouvir sem custos externos), com sensação de jogo viciante e sem enrolação ou regras chatas de gramática. Interface limpa, leve, motivadora e sem frustração.
Suporte inicial em Português de Moçambique com chave para Português do Brasil nas definições.

2. FLUXO DE APRENDIZAGEM POR VOZ:
- Passo 1: O app apresenta a expressão (ex: "Hello" / "Olá") e toca a pronúncia nativa (áudio normal e botão de áudio lento).
- Passo 2: O utilizador toca no microfone grande e pronuncia em inglês ("Hello"). Feedback visual e sonoro imediato de acerto ou incentivo.
- Passo 3: O app pede para dizer o significado em português no microfone ("Olá").
- Bloco curto de 4 a 5 palavras por etapa para não cansar a mente.

3. EXERCÍCIOS E AJUDA INTELIGENTE:
- Teste de compreensão auditiva (ouve em inglês e fala em português no microfone).
- Memória invertida (mostra em português e fala em inglês no microfone).
- Se tiver dúvida, botão de "Ajuda" abre 4 alternativas com distratores semelhantes (ex: para "Good morning" aparecem "Bom dia", "Boa tarde", "Boa noite", "Até amanhã"). Ao identificar a correta, deve obrigatoriamente falar no microfone para confirmar e validar.

4. SISTEMA DE MEMÓRIA E TRATAMENTO DE ERROS:
- Cada palavra tem histórico próprio de domínio: 🟢 Dominado, 🟡 Em prática, 🔴 Precisa rever.
- Se errar, a palavra vai para a fila vermelha. O app repete no mesmo formato até acertar. Depois de acertar, ela é misturada com palavras que já dominava para evitar acerto por mero acaso.
- Antes do exame, há uma etapa de limpeza que foca apenas no que o utilizador errou ou teve mais dificuldade.

5. NÍVEIS, CRONÔMETRO E EXAMES:
- Nível 1: Primeiros contatos (1.1 Cumprimentos, 1.2 Horários, 1.3 Cortesia, 1.4 Apresentações).
- Nível 2 em diante (Sobrevivência, Compras, Rua, etc.) com cadeado fechado.
- Para liberar o Nível 2: 100% de domínio no Nível 1 e aprovação no Exame Final contra o cronômetro, sem botões de ajuda.
- Se chumbar no exame, mensagem motivadora positiva; abre um treino rápido de recuperação apenas com os erros e libera o exame novamente reembaralhado.

6. OUTRAS ÁREAS E GAMIFICAÇÃO:
- Tela inicial com "Hoje para você", sequência de dias 🔥, pontos de XP e botão direto para continuar a fase atual.
- Minijogos rápidos de fixação (Quick Choice falado, Construtor de Frases).
- Minhas Coisas: vocabulário do dia a dia (casa, rua, comida, transporte).
- Funcionamento leve, armazenamento local (localStorage/IndexedDB) e responsivo para celular.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://speak-say-fluent.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b4ab37cb-1068-4dd6-88df-bfcb05688063).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
