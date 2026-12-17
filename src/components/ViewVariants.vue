<template>
  <div>
    <v-progress-linear v-if="progress" indeterminate></v-progress-linear>

    <ViewVariantsCore
      v-if="view && !progress"
      :view="view"
      :d_id="'normalize_' + d_type"
      :selector="selector"
      :c_s_var="c_s_var"
      :c_s_seq="c_s_seq"
    />
  </div>
</template>

<script>
import MutalyzerService from "../services/MutalyzerService.js";
import ViewVariantsCore from "../components/ViewVariantsCore.vue";

export default {
  name: "ViewVariants",
  components: {
    ViewVariantsCore,
  },
  props: {
    description: null,
    only_variants: null,
    sequence: null,
    d_type: null,
    selector: null,
    c_s_var: null,
    c_s_seq: null,
  },
  data() {
    return {
      view: [],
      progress: true,
    };
  },
  created: function () {
    this.get_variants();
  },
  methods: {
    get_variants: function () {
      if (this.description && !this.only_variants && !this.sequence) {
        MutalyzerService.view(this.description).then((response) => {
          this.progress = false;
          if (response.data) {
            this.view = response.data;
          }
        });
      } else if (this.description && this.only_variants && this.sequence) {
        MutalyzerService.view(this.description, {
          only_variants: this.only_variants,
          sequence: this.sequence,
        }).then((response) => {
          this.progress = false;
          if (response.data) {
            this.view = response.data;
          }
        });
      }
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>
<style scoped>
.wrapper {
  overflow-x: auto;
  white-space: nowrap;
  margin-top: 5px;
  margin-left: 5px;
  padding: 5px;
  background-color: rgb(var(--v-theme-surface-1));
}

.variant {
  font-family: monospace;
  margin-top: 15px;
  padding: 5px;
  background-color: rgb(var(--v-theme-sequence-1));
}

.seq-variant {
  background-color: rgb(var(--v-theme-sequence-1));
  display: inline-block;
  vertical-align: middle;
  text-align: center;
  padding: 5px;
  margin: 0 auto;
  font-family: monospace;
}

.seq {
  letter-spacing: 2px;
  text-indent: 2px;
  display: inline-block;
  vertical-align: middle;
  text-align: center;
  margin: 0 auto;
  font-family: monospace;
  color: rgb(var(--v-theme-ink));
}

.seq-elem {
  text-align: center;
}

.seq-elem:hover {
  background-color: rgb(var(--v-theme-mark));
  cursor: pointer;
}

.seqdel {
  display: inline-block;
  text-align: center;
  font-family: monospace;
  color: rgb(var(--v-theme-ink-red));
}

.seqins {
  display: inline-block;
  text-align: center;
  font-family: monospace;
  color: rgb(var(--v-theme-ink-indigo));
}
</style>
