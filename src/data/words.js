// Listas de palavras usadas para gerar os testes de digitação.

const english = `the be to of and a in that have I it for not on with he as you do at this
but his by from they we say her she or an will my one all would there their what so up out if about who get
which go me when make can like time no just him know take people into year your good some could them see other
than then now look only come its over think also back after use two how our work first well way even new want
because any these give day most us man find here thing tell long very great little own old right big high
different small large next early young important few public bad same able water part place case week company
where system program question during number group problem fact life child eye school state family student
country never under last another while house world start might again never begin keep hold turn bring happen
write provide sit stand lose pay meet include continue set learn change lead understand watch follow stop
create speak read allow add spend grow open walk win offer remember love consider appear buy wait serve die
send expect build stay fall cut reach kill remain suggest raise pass sell require report decide pull carry
break receive agree support hit produce eat cover catch draw choose cause point move play run believe bring
mean become leave put keep let begin seem help talk turn show hear ask try need feel try leave call`
  .trim()
  .split(/\s+/);

const portuguese = `o a de que e do da em um para com nao uma os no se na por mais as dos como mas ao ele das
tem seu sua ou quando muito nos ja eu tambem so pelo pela ate isso ela entre depois sem mesmo aos seus quem
nas me esse eles voce essa num nem suas meu as minha numa pelos elas qual sera nos lhe deles essas esses pelas
este dele tu te voces vos lhes meus minhas teu tua teus tuas nosso nossa nossos nossas dela delas esta estes
estas aquele aquela aqueles aquelas isto aquilo estou esta estamos estao estive esteve estivemos estiveram
casa tempo vida gente coisa dia ano mundo pessoa parte trabalho lugar forma noite agua terra homem mulher
menino menina cidade pais estado escola livro palavra grupo problema questao caso ponto governo empresa
programa hora amigo familia historia nome carro rua porta janela mesa cadeira comida fogo campo verde azul
grande pequeno novo velho bom ruim alto baixo forte fraco claro escuro rapido lento facil dificil certo
errado quente frio limpo sujo cheio vazio primeiro ultimo melhor pior maior menor fazer dizer poder ver dar
saber querer ficar dever falar achar chamar levar deixar pensar viver sentir voltar chegar passar trazer
comer beber dormir andar correr ouvir cantar contar abrir fechar mudar criar buscar perder ganhar mostrar`
  .trim()
  .split(/\s+/);

export const LANGUAGES = {
  english: { label: 'english', words: english },
  portuguese: { label: 'português', words: portuguese },
};

const PUNCTUATION = ['.', ',', '.', '?', '!', ';', ':', '.', ',', '...'];

function randomOf(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function withPunctuation(word, isFirst) {
  let result = word;
  const roll = Math.random();

  if (roll < 0.05) {
    result = `"${result}"`;
  } else if (roll < 0.09) {
    result = `(${result})`;
  } else if (roll < 0.12) {
    result = `${result}'s`;
  }

  if (Math.random() < 0.22) {
    result += randomOf(PUNCTUATION);
  }

  if (isFirst || Math.random() < 0.1) {
    result = result.replace(/[a-zà-ú]/, (c) => c.toUpperCase());
  }

  return result;
}

function randomNumber() {
  const digits = 1 + Math.floor(Math.random() * 4);
  let n = '';
  for (let i = 0; i < digits; i += 1) n += Math.floor(Math.random() * 10);
  return n;
}

/**
 * Gera `count` palavras aleatórias respeitando idioma e modificadores.
 * `startsSentence` indica se a primeira palavra abre uma frase (para maiúscula).
 */
export function generateWords(count, language, punctuation, numbers, startsSentence = true) {
  const source = (LANGUAGES[language] || LANGUAGES.english).words;
  const out = [];
  let newSentence = startsSentence;

  for (let i = 0; i < count; i += 1) {
    if (numbers && Math.random() < 0.12) {
      out.push(randomNumber());
      continue;
    }

    let word = randomOf(source);
    // evita repetir a palavra anterior
    if (out.length && out[out.length - 1] === word) {
      word = randomOf(source);
    }

    if (punctuation) {
      word = withPunctuation(word, newSentence);
      newSentence = /[.?!]$/.test(word);
    }

    out.push(word);
  }

  return out;
}
