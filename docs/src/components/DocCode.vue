<template>
  <div class="doc-code">
    <pre class="doc-code__inner"><code class="doc-code__code" :class="codeClass" v-html="highlightedCode" /></pre>

    <div class="doc-code__copy-button">
      <doc-copy-button :text="decodedCode" />
    </div>
  </div>
</template>

<script>
import hljs from 'highlight.js/lib/common'

export default {
  props: {
    code: {
      type: String,
      required: true
    },

    language: {
      default: 'auto',
      type: String
    }
  },

  computed: {
    codeClass () {
      return `language-${this.language}`
    },

    decodedCode () {
      // Aqui está dando problema para fazer decodeURI quando eu passo algum valor com porcentagem.
      // Por exemplo, se no arquivo .md eu passo dentro de um "```js" um valor como 25%
      // O decodeURI não funciona, para resolver isto, achei a seguinte solução no stackoverflow:
      // https://stackoverflow.com/questions/9064536/javascript-decodeuricomponent-malformed-uri-exception

      const content = this.code.toString().replace(/%/g, '~~pct~~')
      return decodeURI(content).replace(/~~pct~~/g, '%')
    },

    highlightedCode () {
      if (!this.language || this.language === 'auto') {
        return hljs.highlightAuto(this.decodedCode).value
      }

      return hljs.highlight(this.decodedCode, { language: this.language }).value
    }
  }
}
</script>

<style lang="scss">
@import 'highlight.js/styles/github.css';

.doc-code {
  background-color: $grey-4;
  border-radius: $generic-border-radius;
  margin-bottom: 16px;
  position: relative;

  &__inner,
  &__code {
    color: var(--qas-text-strong);
    font-size: 12px;
    margin: 0;
  }

  &__code {
    display: block;
    overflow: auto;
    padding: 1em;
  }

  &__copy-button {
    position: absolute;
    right: 8px;
    top: 8px;
  }
}

/*
 * Modo escuro: o tema "github.css" do highlight.js é claro, aqui aplicamos a paleta do "github-dark.css" só
 * dentro do "body--dark", sem precisar carregar os dois temas inteiros.
 */
.body--dark .doc-code {
  background-color: var(--qas-background-color);

  .doc-code__inner,
  .doc-code__code {
    color: #c9d1d9;
  }

  .hljs-doctag,
  .hljs-keyword,
  .hljs-meta .hljs-keyword,
  .hljs-template-tag,
  .hljs-template-variable,
  .hljs-type,
  .hljs-variable.language_ {
    color: #ff7b72;
  }

  .hljs-title,
  .hljs-title.class_,
  .hljs-title.class_.inherited__,
  .hljs-title.function_ {
    color: #d2a8ff;
  }

  .hljs-attr,
  .hljs-attribute,
  .hljs-literal,
  .hljs-meta,
  .hljs-number,
  .hljs-operator,
  .hljs-variable,
  .hljs-selector-attr,
  .hljs-selector-class,
  .hljs-selector-id {
    color: #79c0ff;
  }

  .hljs-regexp,
  .hljs-string,
  .hljs-meta .hljs-string {
    color: #a5d6ff;
  }

  .hljs-built_in,
  .hljs-symbol {
    color: #ffa657;
  }

  .hljs-comment,
  .hljs-code,
  .hljs-formula {
    color: #8b949e;
  }

  .hljs-name,
  .hljs-quote,
  .hljs-selector-tag,
  .hljs-selector-pseudo {
    color: #7ee787;
  }

  .hljs-subst,
  .hljs-emphasis,
  .hljs-strong {
    color: #c9d1d9;
  }

  .hljs-section {
    color: #1f6feb;
  }

  .hljs-bullet {
    color: #f2cc60;
  }

  .hljs-addition {
    background-color: #033a16;
    color: #aff5b4;
  }

  .hljs-deletion {
    background-color: #67060c;
    color: #ffdcd7;
  }
}
</style>
