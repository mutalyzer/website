<template>
  <div class="transfer">
    <!-- DNA + RNA + Side Panel Container -->
    <div
      v-if="hasDnaContent || hasRnaContent"
      class="main"
      :class="{ 'has-side-panel': showStructure && hasStructureData }"
    >
      <div class="content">
        <!-- DNA Section -->
        <div
          v-if="hasDnaContent"
          class="section"
          :class="{ 'with-arrow': hasRnaContent || hasProteinDescription }"
        >
          <div class="bar">
            <img src="@/assets/dna.svg" width="28" height="28" class="icon" />
          </div>
          <div class="body">
            <!-- Genomic Description -->
            <div v-if="hasGenomicDescription" class="item">
              <div class="label-overline">Genomic Description</div>
              <Description
                :description="response.equivalent_descriptions.g[0].description"
                css_class="ok-description-link"
                to_name="Normalizer"
                :to_params="{
                  descriptionRouter:
                    response.equivalent_descriptions.g[0].description,
                }"
              />
            </div>

            <!-- Coding Transcript Description -->
            <div v-if="shouldShowCodingDescription" class="item">
              <v-row align="center" no-gutters>
                <v-col>
                  <div class="label-overline mb-0">
                    {{ transcriptDescriptionTitle }}
                  </div>
                  <div
                    v-if="geneInfo"
                    class="text-caption text-ink-grey mt-1"
                  >
                    {{ geneInfo }}
                  </div>
                </v-col>
                <v-col v-if="hasStructureData" cols="auto">
                  <v-btn
                    variant="text"
                    size="small"
                    color="link"
                    :append-icon="structureIcon"
                    @click="showStructure = !showStructure"
                  >
                    Transcript Details
                  </v-btn>
                </v-col>
              </v-row>

              <div
                :class="{
                  'description-panel': showStructure && hasStructureData,
                }"
              >
                <Description
                  :description="codingDescription"
                  css_class="ok-description-link"
                  to_name="Normalizer"
                  :to_params="{ descriptionRouter: codingDescription }"
                />
              </div>

              <!-- Transcript Details - Narrow screens -->
              <v-expand-transition>
                <div
                  v-if="showStructure && hasStructureData"
                  class="mt-3 d-lg-none"
                >
                  <v-card color="surface-1" flat>
                    <v-card-text class="pa-3">
                      <TranscriptDetails
                        :selector-short="response.selector_short"
                        :normalized-model="response.normalized_model"
                      />
                    </v-card-text>
                  </v-card>
                </div>
              </v-expand-transition>
            </div>
          </div>
        </div>

        <!-- RNA Section -->
        <div
          v-if="hasRnaContent"
          class="section"
          :class="{ 'with-arrow': hasProteinDescription }"
        >
          <div class="bar">
            <img src="@/assets/rna.svg" width="28" height="28" class="icon" />
          </div>
          <div class="body">
            <div v-if="rnaDescription" class="item">
              <div class="label-overline">{{ rnaDescriptionTitle }}</div>
              <Description
                :description="rnaDescription"
                css_class="ok-description-link"
                to_name="Normalizer"
                :to_params="{ descriptionRouter: rnaDescription }"
              />
            </div>

            <div v-if="response.rna && response.rna.errors" class="item">
              <div class="label-overline">Predictions</div>
              <v-alert
                v-for="(error, index) in response.rna.errors"
                :key="index"
                color="error"
                variant="tonal"
                rounded="0"
                border="start"
                class="mb-2"
              >
                {{ getMessage(error) }}
              </v-alert>
            </div>
          </div>
        </div>
      </div>

      <!-- Transcript Details - Desktop (Right Panel) -->
      <div
        v-if="hasStructureData && showStructure"
        class="side-panel d-none d-lg-block"
      >
        <v-card color="surface-1" flat rounded="0">
          <v-card-text class="pa-3">
            <TranscriptDetails
              :selector-short="response.selector_short"
              :normalized-model="response.normalized_model"
            />
          </v-card-text>
        </v-card>
      </div>
    </div>

    <!-- Protein Section - Outside main to avoid shrinking -->
    <div v-if="hasProteinDescription" class="section">
      <div class="bar">
        <img src="@/assets/protein.svg" width="28" height="28" class="icon" />
      </div>
      <div class="body">
        <div class="item">
          <v-row align="center" no-gutters>
            <v-col>
              <div class="label-overline">Predicted Protein Description</div>
            </v-col>
            <v-col v-if="hasProteinSequences" cols="auto">
              <v-btn
                variant="text"
                size="small"
                color="link"
                :append-icon="
                  showProteinSequences ? 'mdi-chevron-up' : 'mdi-chevron-down'
                "
                @click="showProteinSequences = !showProteinSequences"
              >
                Protein Sequences
              </v-btn>
            </v-col>
          </v-row>

          <Description
            :description="response.protein.description"
            css_class="ok-description-link"
            to_name="Normalizer"
            :to_params="{ descriptionRouter: response.protein.description }"
          />
        </div>

        <v-expand-transition>
          <div v-if="showProteinSequences && hasProteinSequences" class="item">
            <AffectedProtein :protein="response.protein" />
          </div>
        </v-expand-transition>
      </div>
    </div>
  </div>
</template>

<script>
import Description from "../components/Description.vue";
import AffectedProtein from "../components/AffectedProtein.vue";
import TranscriptDetails from "../components/TranscriptDetails.vue";

export default {
  name: "BioTransfer",
  components: {
    Description,
    AffectedProtein,
    TranscriptDetails,
  },
  props: {
    response: {
      type: Object,
      required: true,
    },
  },
  data: function () {
    return {
      showStructure: false,
      showProteinSequences: false,
    };
  },
  computed: {
    // The details open to the right (wide screens) or below (narrower ones).
    structureIcon() {
      if (this.$vuetify.display.lgAndUp) {
        return this.showStructure ? "mdi-chevron-left" : "mdi-chevron-right";
      }
      return this.showStructure ? "mdi-chevron-up" : "mdi-chevron-down";
    },
    hasGenomicDescription: function () {
      if (
        this.response &&
        this.response.equivalent_descriptions &&
        this.response.equivalent_descriptions.g &&
        this.response.equivalent_descriptions.g.length > 0
      ) {
        return true;
      }
      return false;
    },

    shouldShowCodingDescription: function () {
      if (
        this.response &&
        this.response.normalized_description &&
        this.response.normalized_model
      ) {
        var cs = this.response.normalized_model.coordinate_system;
        return cs === "c" || cs === "n";
      }
      return false;
    },

    codingDescription: function () {
      if (this.response && this.response.normalized_description) {
        return this.response.normalized_description;
      }
      return null;
    },

    geneInfo: function () {
      if (this.response && this.response.gene_id) {
        return "Gene: " + this.response.gene_id;
      }
      return null;
    },

    transcriptDescriptionTitle: function () {
      if (this.response && this.response.normalized_model) {
        var cs = this.response.normalized_model.coordinate_system;
        if (cs === "c") {
          return "Coding Transcript Description";
        }
        if (cs === "n") {
          return "Non-Coding Transcript Description";
        }
      }
      return "Transcript Description";
    },

    hasStructureData: function () {
      if (this.response && this.response.selector_short) {
        var s = this.response.selector_short;
        var hasExon =
          s.exon && s.exon.g && s.exon.g.length > 0 && (s.exon.c || s.exon.n);
        var hasCds = s.cds && s.cds.g && s.cds.g.length > 0 && s.cds.c;
        return hasExon || hasCds;
      }
      return false;
    },

    hasDnaContent: function () {
      return this.hasGenomicDescription || this.shouldShowCodingDescription;
    },

    isRnaInput: function () {
      if (this.response && this.response.normalized_model) {
        return this.response.normalized_model.coordinate_system === "r";
      }
      return false;
    },

    hasRnaContent: function () {
      if (this.response && this.response.rna) {
        var rna = this.response.rna;
        if (rna.description || rna.errors) {
          return true;
        }
      }
      return this.isRnaInput;
    },

    rnaDescription: function () {
      if (this.response && this.response.rna && this.response.rna.description) {
        return this.response.rna.description;
      }
      if (
        this.isRnaInput &&
        this.response &&
        this.response.normalized_description
      ) {
        return this.response.normalized_description;
      }
      return null;
    },

    rnaDescriptionTitle: function () {
      if (this.response && this.response.rna && this.response.rna.description) {
        return "Predicted RNA Description";
      }
      if (this.isRnaInput) {
        return "RNA Description";
      }
      return "Predicted RNA Description";
    },

    hasProteinDescription: function () {
      if (
        this.response &&
        this.response.protein &&
        this.response.protein.description
      ) {
        return true;
      }
      return false;
    },

    hasProteinSequences: function () {
      if (this.response && this.response.protein) {
        var p = this.response.protein;
        return p.reference || p.predicted;
      }
      return false;
    },
  },
  methods: {
    getMessage: function (message) {
      if (message.details) {
        if (message.options) {
          return (
            message.details +
            " Choose from: " +
            message.options.join(", ") +
            "."
          );
        }
        return message.details;
      }
      return message;
    },
  },
};
</script>

<style scoped>
.transfer {
  display: flex;
  flex-direction: column;
}

.main {
  display: flex;
  overflow: visible;
  margin-bottom: 24px;
}

.main.has-side-panel {
  gap: 16px;
}

.content {
  flex: 1;
  min-width: 0;
  overflow: visible;
}

.side-panel {
  flex: 0 0 400px;
  align-self: flex-start;
}

.section {
  display: flex;
  margin-bottom: 24px;
  position: relative;
}

.content > .section:last-child,
.transfer > .section:last-child {
  margin-bottom: 0;
}

.section.with-arrow::after {
  content: "";
  position: absolute;
  bottom: -18px;
  left: 0;
  width: 24px;
  height: 12px;
  background-color: rgb(var(--v-theme-rail));
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.bar {
  width: 24px;
  flex-shrink: 0;
  background-color: rgb(var(--v-theme-rail));
  display: flex;
  justify-content: center;
  padding-top: 8px;
}

.icon {
  flex-shrink: 0;
}

.body {
  flex: 1;
  padding: 8px 0 8px 16px;
}

.item {
  margin-bottom: 16px;
}

.item:last-child {
  margin-bottom: 0;
}

.description-panel {
  background-color: rgb(var(--v-theme-surface-1));
  padding: 12px;
  margin-top: 8px;
  margin-right: -16px;
}

</style>
