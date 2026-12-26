<template>
    <div class="_card">
        <img :src="img" v-if="img">
        <div class="_layout-text">
            <h1 v-if="title">{{title}}</h1>
            <slot />
        </div>
    </div>
</template>
<script>
export default {
    props:{
        img: {
            required: false,
            type: String,
            default: ""
        },
        title: {
            required: false,
            type: String,
            default: ""
        },
        vertical: {
            required: true,
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            layout: this.vertical ? "grid" : "flex",
            fullWidthImg: this.vertical ? "100%" : "auto",
            radiusImg: this.vertical ? "15px 15px 0px 0px" : "15px 0px 0px 15px"
        }
    }
}
</script>
<style scoped>
._card {
  background-color: var(--color-surface);
  color: var(--color-text);
  display: v-bind(layout);
  width: 80vw;
  box-sizing: border-box;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

._card img {
  width: v-bind(fullWidthImg);
  max-width: 500px;
  border-radius: v-bind(radiusImg);
  object-fit: cover;
}

._layout-text {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 20px 24px;
  margin: 0;
}

._layout-text > :first-child {
  margin-top: 0;
}

@media (max-width: 480px) {
  ._layout-text {
    padding: 20px 16px;
  }
}
</style>
