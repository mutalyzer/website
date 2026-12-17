<template>
  <div>
    <div class="text-uppercase">{{ error.details }}</div>
    <div>
      <span v-if="error.correct.view" class="correct">{{
        error.correct.view
      }}</span>
      <span v-if="error.erroneus.view" class="erroneus">{{
        error.erroneus.view
      }}</span>
      <span v-if="error.unknown.view" class="unknown">{{
        error.unknown.view
      }}</span>
    </div>
    <div>
      <div class="text-uppercase mt-2 text-ink">Expecting:</div>
    </div>
    <div v-for="(expecting, index) in error.erroneus.expecting" :key="index">
      <div class="expecting">{{ expecting }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ModelView",
  props: {
    errorModel: {},
  },
  data() {
    return {
      error: {},
    };
  },
  created: function () {
    this.error = this.unpackModel(this.errorModel);
  },
  methods: {
    unpackModel: function (model) {
      var values = { details: "Unexpected character:" };
      var pos_in_stream = model.pos_in_stream;
      values.correct = {
        view: model.description.slice(0, pos_in_stream),
      };
      values.erroneus = {
        view: model.description.slice(pos_in_stream, pos_in_stream + 1),
      };
      if (model.expecting) {
        values.erroneus.expecting = [...new Set(model.expecting)];
      }
      values.unknown = {
        view: model.description.slice(
          pos_in_stream + 1,
          model.description.length,
        ),
      };
      return values;
    },
  },
};
</script>

<style scoped>
.correct {
  font-family: monospace;
  color: rgb(var(--v-theme-ink));
  display: inline;
  margin-left: 5px;
}

.unknown {
  font-family: monospace;
  display: inline;
  color: #ef9a9a;
}

.erroneus {
  font-family: monospace;
  text-align: center;
  display: inline;
  margin: 3px;
  padding: 4px 2px;
  color: rgb(var(--v-theme-on-error));
  background-color: rgb(var(--v-theme-error));
}

.expecting {
  margin: 5px 5px 0px;
  padding: 5px;
  color: rgb(var(--v-theme-ink));
  background-color: rgb(var(--v-theme-surface-1));
  font-family: monospace;
}
</style>
