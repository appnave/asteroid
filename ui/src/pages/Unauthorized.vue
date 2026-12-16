<template>
  <error-component v-bind="errorProps" />
</template>

<script>
import ErrorComponent from './ErrorComponent.vue'
import bigShoesWalkingDogSVG from '../assets/big-shoes-walking-the-dog.svg'
import bigShoesWalkingDogDarkSVG from '../assets/big-shoes-walking-the-dog-dark.svg'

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
        // no modo escuro a ilustração usa traços claros, os pretos sumiriam no fundo.
        imagePath: this.$q.dark.isActive ? bigShoesWalkingDogDarkSVG : bigShoesWalkingDogSVG,
        buttonProps: {
          to: { path: '/auth/login' },
          label: 'Entrar novamente'
        }
      }
    }
  }
}
</script>
