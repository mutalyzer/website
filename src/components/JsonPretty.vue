<template>
  <vue-json-pretty
    :data="summary"
    :deep="deep"
    :show-double-quotes="showDoubleQuotes"
    :show-length="showLength"
    :show-line="showLine"
    :collapsed-on-click-brackets="collapsedOnClickBrackets"
  >
  </vue-json-pretty>
</template>

<script>
import VueJsonPretty from "vue-json-pretty";
import "vue-json-pretty/lib/styles.css";

export default {
  name: "JsonPretty",
  components: {
    VueJsonPretty,
  },
  props: {
    summary: null,
  },
  data() {
    return {
      showLength: false,
      showLine: true,
      showDoubleQuotes: true,
      collapsedOnClickBrackets: true,
      deep: 7,
    };
  },
};
</script>
