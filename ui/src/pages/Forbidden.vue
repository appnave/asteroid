<template>
  <error-component v-bind="errorProps" />
</template>

<script>
import ErrorComponent from './ErrorComponent.vue'
import bigShoesWalkingDogSVG from '../assets/big-shoes-walking-the-dog.svg'
import bigShoesWalkingDogDarkPNG from '../assets/big-shoes-walking-the-dog-dark.png'

export default {
  name: 'Forbidden',

  components: {
    ErrorComponent
  },

  computed: {
    errorProps () {
      return {
        code: '403',
        description: 'Parece que você não tem permissão para acessar esta página. \n Sugerimos que entre em contato com o administrador.',
        // no modo escuro a ilustração é preenchida de branco com contorno claro, o traço preto sumiria no fundo.
        imagePath: this.$q.dark.isActive ? bigShoesWalkingDogDarkPNG : bigShoesWalkingDogSVG,
        buttonProps: {
          to: { path: '/' },
          label: 'Voltar ao início'
        }
      }
    }
  }
}
</script>
