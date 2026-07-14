import Vue from 'vue';
import AppComponent from './App.vue';

Vue.component('app-component', AppComponent);

new Vue({
  el: '#sidepanel',
  render: createElement => {
    return createElement(AppComponent);
  }
});