<script>
export default {
  data() {
    return {
      units: [
        { id: 1, name: 'Zealot', activationCounter: 0 }
        , { id: 2, name: 'Stalker', activationCounter: 0 }
        , { id: 3, name: 'High Templar', activationCounter: 0 }
      ]
      , listening: false
      , counter: 0
    }
  },
  computed: {
    totalActivations() {
      let totalCount = 0;
      this.units.forEach((unit) => {
        totalCount += unit.activationCounter;
      });

      return totalCount;
    }
  },
  methods: {
    increment(unit) {
      unit.activationCounter += 1;
    },
    decrement(unit) {
      unit.activationCounter -= 1;

      if (unit.activationCounter < 0) {
        unit.activationCounter = 0
      }
    },
    isDisabled(unit) {
      return unit.activationCounter === 0 ? true : false;
    }
  }
};
</script>

<template>
  <!-- <div v-for="unit in units" :key="unit.id">
    <span>{{ unit.name }}</span>
    <p>numero de activaciones: {{ unit.activationCounter }}</p>
    <button @click="increment(unit)">Incrementar</button>
    <button @click="decrement(unit)" :disabled="isDisabled(unit)">Decrementar</button>
  </div> -->
  <main class="terminal">

    <header class="header">
      <div class="emblem">◇</div>
      <h1>PROTOSS COMMAND</h1>
      <span class="subtitle">TACTICAL COMMAND SYSTEM</span>
    </header>

    <section class="monitor" id="monitor">
      <div class="indicator"></div>
      <span id="status">Sistema en espera</span>
      <p id="heard"></p>
    </section>

    <section class="units">

      <article class="unit" id="zealot">
        <div class="unit-symbol">⟐</div>
        <h2>ZEALOT</h2>
        <span class="unit-name">Fanático</span>
        <div class="counter" id="zealot-count">0</div>
        <span class="counter-label">Activaciones</span>
      </article>

      <article class="unit" id="stalker">
        <div class="unit-symbol">⟡</div>
        <h2>STALKER</h2>
        <span class="unit-name">Acechador</span>
        <div class="counter" id="stalker-count">0</div>
        <span class="counter-label">Activaciones</span>
      </article>

      <article class="unit" id="highTemplar">
        <div class="unit-symbol">⟡</div>
        <h2>HIGH TEMPLAR</h2>
        <span class="unit-name">Alto templario</span>
        <div class="counter" id="highTemplar-count">0</div>
        <span class="counter-label">Activaciones</span>
      </article>

    </section>

    <section class="controls">
      <button id="start">Activar micrófono</button>
      <button id="stop">Detener micrófono</button>
      <button id="test">Probar audio</button>
    </section>

  </main>
</template>

<style></style>