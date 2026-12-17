<template>
  <error-component v-bind="errorProps" />
</template>

<script>
import ErrorComponent from './ErrorComponent.vue'
import bigShoesWalkingDogSVG from '../assets/big-shoes-walking-the-dog.svg'
import bigShoesWalkingDogDarkPNG from '../assets/big-shoes-walking-the-dog-dark.png'

export default {
  name: 'Unauthorized',

  components: {
    ErrorComponent
  },

  computed: {
    errorProps () {
      return {
        code: '401',
        description: 'Ops... Parece que você foi desconectado do sistema. \n Por favor, entre na sua conta novamente.',
        // no modo escuro a ilustração é preenchida de branco com contorno claro, o traço preto sumiria no fundo.
        imagePath: this.$q.dark.isActive ? bigShoesWalkingDogDarkPNG : bigShoesWalkingDogSVG,
        buttonProps: {
          to: { path: '/auth/login' },
          label: 'Entrar novamente'
        }
      }
    }
  }
}
</script>
