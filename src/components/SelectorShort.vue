<template>
  <div>
    <v-expansion-panels v-model="panel" multiple flat class="mb-5" rounded="0">
      <v-expansion-panel>
        <v-expansion-panel-title class="text-uppercase text-blue-grey-lighten-2">
          Exon positions
        </v-expansion-panel-title>
        <v-expansion-panel-text class="pt-5">
          <v-data-table
            density="compact"
            :items-per-page="5"
            :headers="exon_headers"
            :items="exon_values"
          ></v-data-table>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel v-if="cds_values">
        <v-expansion-panel-title class="text-uppercase text-blue-grey-lighten-2">
          CDS positions
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-data-table
            density="compact"
            :items-per-page="5"
            :headers="cds_headers"
            :items="cds_values"
            :hide-default-footer="true"
          ></v-data-table>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script>
export default {
  name: "SelectorShort",
  props: {
    selector: null,
  },
  data() {
    return {
      panel: [0, 1],
      exon_headers: [],
      exon_values: [],
      cds_headers: [],
      cds_values: null,
    };
  },
  created: function () {
    this.getExonValues();
    this.getExonHeaders();
    this.getCdsValues();
    this.getCdsHeaders();
  },
  methods: {
    getExonValues() {
      var output = [];
      for (var i = 0; i < this.selector.exon.g.length; i++) {
        if (this.selector.exon.c) {
          output.push({
            name: i + 1,
            g_s: this.selector.exon.g[i][0],
            g_e: this.selector.exon.g[i][1],
            c_s: this.selector.exon.c[i][0],
            c_e: this.selector.exon.c[i][1],
          });
        } else if (this.selector.exon.n) {
          output.push({
            name: i + 1,
            g_s: this.selector.exon.g[i][0],
            g_e: this.selector.exon.g[i][1],
            n_s: this.selector.exon.n[i][0],
            n_e: this.selector.exon.n[i][1],
          });
        } else {
          output.push({
            name: i + 1,
            g_s: this.selector.exon.g[i][0],
            g_e: this.selector.exon.g[i][1],
          });
        }
      }
      this.exon_values = output;
    },
    getCdsValues() {
      var output = [];
      if (this.selector.cds) {
        output.push({
          g_s: this.selector.cds.g[0][0],
          g_e: this.selector.cds.g[0][1],
          c_s: this.selector.cds.c[0][0],
          c_e: this.selector.cds.c[0][1],
        });
      }
      if (output.length > 0) {
        this.cds_values = output;
      }
    },
    getExonHeaders() {
      var output = [];
      if (this.selector.exon.c) {
        output.push(
          ...[
            { title: "Number", key: "name", sortable: false },
            { title: "Start (g.)", key: "g_s" },
            { title: "End (g.)", key: "g_e" },
            { title: "Start (c.)", key: "c_s", sortable: false },
            { title: "End (c.)", key: "c_e", sortable: false },
          ],
        );
      } else if (this.selector.exon.n) {
        output.push(
          ...[
            { title: "Number", key: "name" },
            { title: "Start (g.)", key: "g_s" },
            { title: "End (g.)", key: "g_e" },
            { title: "Start (n.)", key: "n_s" },
            { title: "End (n.)", key: "n_e" },
          ],
        );
      }
      this.exon_headers = output;
    },
    getCdsHeaders() {
      var output = [];
      if (this.selector.exon.c) {
        output.push(
          ...[
            { title: "Start (g.)", key: "g_s", sortable: false },
            { title: "End (g.)", key: "g_e", sortable: false },
            { title: "Start (c.)", key: "c_s", sortable: false },
            { title: "End (c.)", key: "c_e", sortable: false },
          ],
        );
      }
      this.cds_headers = output;
    },
  },
};
</script>
