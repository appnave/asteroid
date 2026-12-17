<template>
  <error-component v-bind="errorProps" />
</template>

<script>
import ErrorComponent from './ErrorComponent.vue'
import bigShoesHereSVG from '../assets/big-shoes-hero.svg'
import bigShoesHereDarkPNG from '../assets/big-shoes-hero-dark.png'

export default {
  name: 'NotFound',

  components: {
    ErrorComponent
  },

  computed: {
    errorProps () {
      return {
        code: '404',
        description: 'A página que você está tentando acessar está indisponível ou não existe.',
        // no modo escuro a ilustração é preenchida de branco com contorno claro, o traço preto sumiria no fundo.
        imagePath: this.$q.dark.isActive ? bigShoesHereDarkPNG : bigShoesHereSVG,
        buttonProps: {
          to: { path: '/' },
          label: 'Voltar ao início'
        }
      }
    }
  }
}
</script>
