# digita.dev

Um site de treino de digitação no estilo do [Monkeytype](https://monkeytype.com), feito em React puro — sem bibliotecas extras.

## Funcionalidades

- **Modos de teste**: por tempo (15/30/60/120s) ou por número de palavras (10/25/50/100)
- **Idiomas**: português e inglês
- **Modificadores**: pontuação (`@`) e números (`#`)
- **Feedback letra a letra**: certo, errado, extra e não digitado, com sublinhado nas palavras erradas
- **Cursor animado** que acompanha a letra atual, com rolagem automática mantendo a linha ativa no meio
- **Resultado completo**: wpm, raw, precisão, consistência, tempo, contagem de caracteres e gráfico de wpm/raw por segundo com marcação dos erros
- **Recorde pessoal** por combinação de modo/idioma/modificadores, salvo no navegador
- **6 temas** (serika dark, dracula, nord, matrix, light, peach), também persistidos

## Atalhos

| Tecla | Ação |
| --- | --- |
| `Tab` ou `Esc` | reinicia o teste |
| `Backspace` | apaga uma letra (volta para a palavra anterior se ela estiver errada) |
| `Ctrl` + `Backspace` | apaga a palavra inteira |

## Rodando

```bash
npm install
npm start     # http://localhost:3000
npm test      # testes de unidade e integração
npm run build # build de produção
```

## Estrutura

```
src/
  App.js                    # layout, configuração, temas e recordes
  hooks/useTypingTest.js    # estado do teste, teclas, cronômetro e cálculo de wpm
  components/
    WordsArea.js            # palavras, cursor e rolagem
    ConfigBar.js            # seleção de modo, idioma e modificadores
    Results.js              # tela de resultado
    Chart.js                # gráfico wpm/raw por segundo
  data/
    words.js                # listas de palavras e gerador
    themes.js               # paletas de cores
```

## Como as métricas são calculadas

- **wpm** = caracteres corretos ÷ 5 ÷ minutos (o espaço depois de uma palavra correta conta como caractere)
- **raw** = todos os caracteres digitados ÷ 5 ÷ minutos
- **precisão** = teclas corretas ÷ total de teclas pressionadas (correções por backspace não apagam o erro)
- **consistência** = 1 − coeficiente de variação do raw por segundo
