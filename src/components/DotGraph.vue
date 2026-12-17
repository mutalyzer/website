<template>
  <div>
    <v-btn v-if="!tooComplex()" icon variant="text" color="primary" @click="getSvg">
      <v-icon>mdi-download</v-icon>
    </v-btn>
    <v-btn v-if="!tooComplex()" icon variant="text" color="primary" @click="resetGraph">
      <v-icon>mdi-arrow-expand-all</v-icon>
    </v-btn>
    <v-alert v-if="tooComplex()" density="compact" variant="outlined" type="error">
      {{ dottext.replace("//", "").trim() }}
    </v-alert>
    <div v-if="!tooComplex()" id="dot-graph" class="graph-container"></div>
  </div>
</template>

<script>
import { graphviz } from "d3-graphviz";

export default {
  name: "DotGraph",
  props: {
    dottext: null,
  },
  data: () => ({
    width: 800,
  }),
  mounted() {
    this.updateWidth();
    this.drawGraph();
    window.addEventListener("resize", this.handleResize);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.handleResize);
  },
  methods: {
    updateWidth() {
      const container = document.getElementById("dot-graph-container");
      if (container) {
        this.width = container.offsetWidth - 40;
      }
    },
    drawGraph() {
      if (this.tooComplex()) {
        return;
      }
      graphviz("#dot-graph", { useWorker: false })
        .fit(true)
        .width(this.width)
        .dot(this.dottext)
        .render();
    },
    handleResize() {
      this.updateWidth();
      if (!this.tooComplex()) {
        this.drawGraph();
      }
    },
    getSvg() {
      var svg = document.getElementById("dot-graph");
      var serializer = new XMLSerializer();
      var svg_content = serializer.serializeToString(svg);
      svg_content = svg_content.substring(svg_content.indexOf(">") + 1);
      svg_content = svg_content.replace("</div>", "");
      //add name spaces.
      if (
        !svg_content.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
      ) {
        svg_content = svg_content.replace(
          /^<svg/,
          '<svg xmlns="http://www.w3.org/2000/svg"',
        );
      }
      if (
        !svg_content.match(/^<svg[^>]+"http:\/\/www\.w3\.org\/1999\/xlink"/)
      ) {
        svg_content = svg_content.replace(
          /^<svg/,
          '<svg xmlns:xlink="http://www.w3.org/1999/xlink"',
        );
      }
      //add xml declaration
      svg_content = '<?xml version="1.0" standalone="no"?>\r\n' + svg_content;
      var outputContent =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg_content);
      var download_link = document.createElement("a");
      download_link.setAttribute("href", outputContent);
      download_link.setAttribute("download", "graph.svg");
      document.body.appendChild(download_link);
      download_link.click();
    },
    resetGraph() {
      graphviz("#dot-graph").resetZoom();
    },
    tooComplex() {
      return this.dottext.startsWith("// Graph too complex");
    },
  },
};
</script>

<style scoped>
.graph-container {
  width: 100%;
  max-height: 70vh;
  margin: auto;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
}

.graph-container :deep(svg) {
  max-width: 100%;
  height: auto !important;
  width: auto !important;
  display: block;
}

/* Graphviz colors the SVG with attributes, which CSS overrides (not in the download). */
.v-theme--dark .graph-container :deep(svg .graph > polygon[fill="white"]) {
  fill: transparent;
}

.v-theme--dark .graph-container :deep(svg [stroke="black"]) {
  stroke: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.v-theme--dark .graph-container :deep(svg [fill="black"]) {
  fill: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.v-theme--dark .graph-container :deep(svg text) {
  fill: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}

/* The source and sink nodes, light blue in the light theme. */
.v-theme--dark .graph-container :deep(svg [fill="aliceblue"]) {
  fill: rgba(var(--v-theme-info), 0.3);
  stroke: rgb(var(--v-theme-info));
}
</style>
