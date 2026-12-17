<template>
  <error-component v-bind="errorProps" />
</template>

<script>
import ErrorComponent from './ErrorComponent.vue'
import bigShoesSittingOnRockSVG from '../assets/big-shoes-sitting-on-rock.svg'
import bigShoesSittingOnRockDarkPNG from '../assets/big-shoes-sitting-on-rock-dark.png'

export default {
  name: 'ServerError',

  components: {
    ErrorComponent
  },

  computed: {
    errorProps () {
      return {
        code: '500',
        description: 'Ops... O sistema está passando por uma instabilidade. \n Já identificamos o problema e estamos trabalhando na solução.',
        // no modo escuro a ilustração é preenchida de branco com contorno claro, o traço preto sumiria no fundo.
        imagePath: this.$q.dark.isActive ? bigShoesSittingOnRockDarkPNG : bigShoesSittingOnRockSVG,
        buttonProps: {
          to: { path: '/' },
          label: 'Voltar ao início'
        }
      }
    }
  }
}
</script>
