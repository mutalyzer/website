<template>
  <div>
    <v-progress-linear v-if="progress" indeterminate></v-progress-linear>

    <v-alert
      v-if="related && related.error"
      type="error"
      variant="tonal"
      border="start"
      class="ma-2"
    >
      {{ related.error }}
      <v-btn variant="text" size="small" @click="retryLoadRelated()">Retry</v-btn>
    </v-alert>

    <div v-if="related && !related.error">
      <!-- Assemblies -->
      <v-sheet>
        <div v-if="related.assemblies" class="label-overline">Assemblies</div>

        <v-hover
          v-for="(assembly, aindex) in related.assemblies"
          :key="aindex"
          v-slot="{ isHovering }"
        >
          <div>
            <v-sheet
              :color="isHovering ? 'surface-2' : 'surface-1'"
              class="pa-2 ma-1"
            >
              <v-row align="center" no-gutters>
                <v-col class="py-0">
                  <div class="v-list-item__title">
                    {{ assembly.accession }}
                  </div>
                  <div class="v-list-item__subtitle">
                    <v-chip size="small" label>{{ assembly.name }}</v-chip>
                    <v-tooltip location="top" :open-delay="0" :close-delay="0" :text="nuccoreTip(assembly.accession)">
                      <template #activator="{ props }">
                        <v-chip
                          v-bind="props"
                          class="ml-1"
                          size="small"
                          label
                          :href="nuccoreUrl(assembly.accession)"
                          target="_blank"
                          rel="noopener"
                        >
                          {{ assembly.accession }}
                          <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                        </v-chip>
                      </template>
                    </v-tooltip>
                  </div>
                </v-col>
                <v-spacer />
                <v-col
                  v-if="
                    !mapped_descriptions[assembly.accession] &&
                    canMapToSpecificAssembly(assembly.accession)
                  "
                  cols="auto"
                  class="py-0"
                >
                  <v-tooltip location="bottom">
                    <template #activator="{ props }">
                      <v-btn
                        color="primary"
                        variant="outlined"
                        size="small"
                        :loading="loading_accessions[assembly.accession]"
                        v-bind="props"
                        @click="map(assembly.accession, true)"
                      >
                        Map
                      </v-btn>
                    </template>
                    <span>
                      Map this description to {{ assembly.accession }}.
                    </span>
                  </v-tooltip>
                </v-col>
              </v-row>

              <v-row
                v-if="
                  mapped_descriptions[assembly.accession] ||
                  mapping_errors[assembly.accession]
                "
              >
                <v-col>
                  <v-card
                    v-if="mapped_descriptions[assembly.accession]"
                    rounded="0"
                    elevation="0"
                    color="paper"
                  >
                    <v-card-subtitle class="text-grey mt-3">
                      Mapped description to {{ assembly.accession }}
                    </v-card-subtitle>
                    <v-card-text>
                      <v-row align="center">
                        <v-col>
                          <div class="ok-description-link">
                            {{ mapped_descriptions[assembly.accession] }}
                          </div>
                        </v-col>
                        <v-col cols="auto">
                          <v-tooltip location="bottom">
                            <template #activator="{ props }">
                              <v-btn
                                v-bind="props"
                                icon
                                variant="plain"
                                @click="copyToClipboard(mapped_descriptions[assembly.accession])"
                              >
                                <v-icon>mdi-content-copy</v-icon>
                              </v-btn>
                            </template>
                            <span>Copy</span>
                          </v-tooltip>
                        </v-col>
                      </v-row>
                    </v-card-text>
                  </v-card>

                  <div v-if="mapping_errors[assembly.accession]">
                    <div class="text-grey mt-3">
                      Mapping description to {{ assembly.accession }} was
                      unsuccessful.
                    </div>
                    <v-alert
                      v-for="(error, index) in mapping_errors[
                        assembly.accession
                      ].errors"
                      :key="index"
                      color="error"
                      variant="tonal"
                      rounded="0"
                      border="start"
                      density="compact"
                      class="mt-2"
                    >
                      <div>{{ getMessage(error) }}</div>
                    </v-alert>
                  </div>
                </v-col>
              </v-row>
            </v-sheet>
            <v-divider class="my-2"></v-divider>
          </div>
        </v-hover>
      </v-sheet>

      <!-- Genes -->
      <v-sheet>
        <div v-if="related.genes" class="label-overline mt-3">Genes</div>
        <v-hover
          v-for="(gene, gindex) in related.genes"
          :key="'gene-' + gindex"
          v-slot="{ isHovering: geneHover }"
        >
          <div>
            <v-sheet
              :color="geneHover ? 'surface-2' : 'surface-1'"
              class="pa-2 ma-1"
            >
              <v-row align="center" no-gutters>
                <v-col class="py-0">
                  <div class="v-list-item__title">{{ gene.name }}</div>
                  <div>
                    <v-chip size="small" label class="ml-1">
                      {{ gene.description }}
                    </v-chip>
                    <v-tooltip location="top" :open-delay="0" :close-delay="0" :text="hgncTip(gene.hgnc_id)">
                      <template #activator="{ props }">
                        <v-chip
                          v-bind="props"
                          size="small"
                          label
                          class="ml-1"
                          :href="hgncUrl(gene.hgnc_id)"
                          target="_blank"
                          rel="noopener"
                        >
                          HGNC:{{ gene.hgnc_id }}
                          <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                        </v-chip>
                      </template>
                    </v-tooltip>
                    <v-tooltip v-if="getNcbiGeneId(gene)" location="top" :open-delay="0" :close-delay="0" :text="ncbiGeneTip(getNcbiGeneId(gene))">
                      <template #activator="{ props }">
                        <v-chip
                          v-bind="props"
                          size="small"
                          label
                          class="ml-1"
                          :href="ncbiGeneUrl(getNcbiGeneId(gene))"
                          target="_blank"
                          rel="noopener"
                        >
                          NCBI Gene: {{ getNcbiGeneId(gene) }}
                          <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                        </v-chip>
                      </template>
                    </v-tooltip>
                  </div>
                </v-col>
              </v-row>

              <!-- Providers -->
              <v-hover
                v-for="(gsource, gsindex) in gene.providers"
                :key="'provider-' + gsindex"
                v-slot="{ isHovering: providerHover }"
              >
                <v-sheet
                  :color="providerHover ? 'surface-2' : 'surface-3'"
                  class="pa-2 ma-1"
                >
                  <v-row align="center" no-gutters>
                    <v-col class="py-0">
                      <div class="v-list-item__title">
                        {{ gsource.accession }}
                      </div>
                      <div class="v-list-item__subtitle">
                        <v-chip size="small" label>RefSeqGene</v-chip>
                        <v-tooltip
                          location="top"
                          :open-delay="0"
                          :close-delay="0"
                          :text="linkForIdentifier(gsource.accession, gsource.name).tip"
                        >
                          <template #activator="{ props }">
                            <v-chip
                              v-bind="props"
                              size="small"
                              label
                              class="ml-1"
                              :href="linkForIdentifier(gsource.accession, gsource.name).href"
                              target="_blank"
                              rel="noopener"
                            >
                              {{ gsource.accession }}
                              <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                            </v-chip>
                          </template>
                        </v-tooltip>
                      </div>
                    </v-col>
                    <v-spacer />
                    <v-col
                      v-if="
                        !mapped_descriptions[gsource.accession] &&
                        canMapToReference(gsource.accession)
                      "
                      cols="auto"
                      class="py-0"
                    >
                      <v-tooltip location="bottom">
                        <template #activator="{ props }">
                          <v-btn
                            color="primary"
                            variant="outlined"
                            size="small"
                            :loading="loading_accessions[gsource.accession]"
                            v-bind="props"
                            @click="map(gsource.accession, false)"
                          >
                            Map
                          </v-btn>
                        </template>
                        <span>
                          Map this description to {{ gsource.accession }}.
                        </span>
                      </v-tooltip>
                    </v-col>
                  </v-row>

                  <v-row
                    v-if="
                      mapped_descriptions[gsource.accession] ||
                      mapping_errors[gsource.accession]
                    "
                  >
                    <v-col>
                      <v-card
                        v-if="mapped_descriptions[gsource.accession]"
                        rounded="0"
                        elevation="0"
                        color="surface-2"
                      >
                        <v-card-subtitle class="text-grey mt-3">
                          Mapped description to {{ gsource.accession }}
                        </v-card-subtitle>
                        <v-card-text>
                          <v-row align="center">
                            <v-col>
                              <div class="ok-description-link">
                                {{ mapped_descriptions[gsource.accession] }}
                              </div>
                            </v-col>
                            <v-col cols="auto">
                              <v-tooltip location="bottom">
                                <template #activator="{ props }">
                                  <v-btn
                                    v-bind="props"
                                    icon
                                    variant="plain"
                                    @click="copyToClipboard(mapped_descriptions[gsource.accession])"
                                  >
                                    <v-icon>mdi-content-copy</v-icon>
                                  </v-btn>
                                </template>
                                <span>Copy</span>
                              </v-tooltip>
                            </v-col>
                          </v-row>
                        </v-card-text>
                      </v-card>

                      <div v-if="mapping_errors[gsource.accession]">
                        <div class="text-grey mt-3">
                          Mapping description to {{ gsource.accession }} was
                          unsuccessful.
                        </div>
                        <v-alert
                          v-for="(error, index) in mapping_errors[
                            gsource.accession
                          ].errors"
                          :key="index"
                          color="error"
                          variant="tonal"
                          rounded="0"
                          border="start"
                          density="compact"
                          class="mt-2"
                        >
                          <div>{{ getMessage(error) }}</div>
                        </v-alert>
                      </div>
                    </v-col>
                  </v-row>
                </v-sheet>
              </v-hover>
              <v-divider></v-divider>

              <!-- Transcripts -->
              <v-hover
                v-for="(transcript, tindex) in gene.transcripts"
                :key="'transcript-' + tindex"
                v-slot="{ isHovering: transcriptHover }"
              >
                <v-sheet
                  :color="transcriptHover ? 'surface-2' : 'surface-3'"
                  class="pa-2 ma-1"
                >
                  <div
                    v-for="(tsource, tsindex) in transcript.providers"
                    :key="'tsource-' + tindex + '-' + tsindex"
                  >
                    <v-row align="center" no-gutters>
                      <v-col class="py-0">
                        <div class="v-list-item__title">
                          {{ tsource.transcript_accession }}
                        </div>
                        <div class="v-list-item__subtitle">
                          <v-chip
                            v-if="tsource.description"
                            class="ml-1"
                            label
                            size="small"
                          >
                            {{ tsource.description }}
                          </v-chip>
                          <v-tooltip
                            location="top"
                            :open-delay="0"
                            :close-delay="0"
                            :text="linkForIdentifier(tsource.transcript_accession, tsource.name).tip"
                          >
                            <template #activator="{ props }">
                              <v-chip
                                v-bind="props"
                                class="ml-1"
                                label
                                size="small"
                                :href="linkForIdentifier(tsource.transcript_accession, tsource.name).href"
                                target="_blank"
                                rel="noopener"
                              >
                                {{ tsource.name }}
                                <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                              </v-chip>
                            </template>
                          </v-tooltip>
                          <v-tooltip
                            location="top"
                            :open-delay="0"
                            :close-delay="0"
                            :text="linkForIdentifier(tsource.protein_accession, tsource.name).tip"
                          >
                            <template #activator="{ props }">
                              <v-chip
                                v-bind="props"
                                class="ml-1"
                                label
                                size="small"
                                :href="linkForIdentifier(tsource.protein_accession, tsource.name).href"
                                target="_blank"
                                rel="noopener"
                              >
                                {{ tsource.protein_accession }}
                                <v-icon size="x-small" class="ml-1">mdi-open-in-new</v-icon>
                              </v-chip>
                            </template>
                          </v-tooltip>
                          <v-chip
                            v-if="transcript.tag"
                            class="ml-1"
                            color="tag"
                            variant="outlined"
                            label
                            size="small"
                          >
                            {{ transcript.tag }}
                          </v-chip>
                        </div>
                      </v-col>
                      <v-col
                        v-if="
                          !mapped_descriptions[tsource.transcript_accession] &&
                          canMapToReference(tsource.transcript_accession)
                        "
                        cols="auto"
                        class="py-0"
                      >
                        <v-tooltip location="bottom">
                          <template #activator="{ props }">
                            <v-btn
                              color="primary"
                              variant="outlined"
                              size="small"
                              :loading="
                                loading_accessions[tsource.transcript_accession]
                              "
                              v-bind="props"
                              @click="map(tsource.transcript_accession, false)"
                            >
                              Map
                            </v-btn>
                          </template>
                          <span>
                            Map this description to
                            {{ tsource.transcript_accession }}.
                          </span>
                        </v-tooltip>
                      </v-col>
                    </v-row>

                    <v-row
                      v-if="
                        mapped_descriptions[tsource.transcript_accession] ||
                        mapping_errors[tsource.transcript_accession]
                      "
                    >
                      <v-col>
                        <v-card
                          v-if="
                            mapped_descriptions[tsource.transcript_accession]
                          "
                          rounded="0"
                          elevation="0"
                          color="surface-2"
                        >
                          <v-card-subtitle class="text-grey mt-3">
                            Mapped description to
                            {{ tsource.transcript_accession }}
                          </v-card-subtitle>
                          <v-card-text>
                            <v-row align="center">
                              <v-col>
                                <div class="ok-description-link">
                                  {{
                                    mapped_descriptions[
                                      tsource.transcript_accession
                                    ]
                                  }}
                                </div>
                              </v-col>
                              <v-col cols="auto">
                                <v-tooltip location="bottom">
                                  <template #activator="{ props }">
                                    <v-btn
                                      v-bind="props"
                                      icon
                                      variant="plain"
                                      @click="copyToClipboard(mapped_descriptions[tsource.transcript_accession])"
                                    >
                                      <v-icon>mdi-content-copy</v-icon>
                                    </v-btn>
                                  </template>
                                  <span>Copy</span>
                                </v-tooltip>
                              </v-col>
                            </v-row>
                          </v-card-text>
                        </v-card>

                        <div
                          v-if="mapping_errors[tsource.transcript_accession]"
                        >
                          <div class="text-grey mt-3">
                            Mapping description to
                            {{ tsource.transcript_accession }} was unsuccessful.
                          </div>
                          <v-alert
                            v-for="(error, index) in mapping_errors[
                              tsource.transcript_accession
                            ].errors"
                            :key="index"
                            color="error"
                            variant="tonal"
                            rounded="0"
                            border="start"
                            density="compact"
                            class="mt-2"
                          >
                            <div>{{ getMessage(error) }}</div>
                          </v-alert>
                        </div>
                      </v-col>
                    </v-row>
                  </div>
                </v-sheet>
              </v-hover>
            </v-sheet>
          </div>
        </v-hover>
      </v-sheet>

      <v-expansion-panels flat class="mt-3 mb-3">
        <v-expansion-panel>
          <v-expansion-panel-title>
            View response as a tree
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <JsonPretty :summary="related" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>
  </div>
</template>

<script>
import JsonPretty from "./JsonPretty.vue";
import MutalyzerService from "../services/MutalyzerService.js";
import converter from "@/mixins/converter.js";

export default {
  name: "Related",
  components: {
    JsonPretty,
  },
  mixins: [converter],
  props: {
    normalized_response: {
      type: Object,
      default: null,
    },
  },
  data: function () {
    return {
      accession: null,
      locations: null,
      related: null,
      mapsuccess: false,
      mapped_descriptions: {},
      mapping_errors: {},
      progress: true,
      loading_accessions: {},
      retryTimeoutId: null,
    };
  },
  mounted: function () {
    this.get_accession();
    this.locations = this.get_locations();
    this.get_related_references_retriever();
  },
  beforeUnmount: function () {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  },
  methods: {
    copyToClipboard(text) {
      navigator.clipboard.writeText(text);
    },

    get_related_references_retriever: function (retryCount) {
      if (retryCount === undefined) {
        retryCount = 0;
      }

      var accessionPrefix = this.accession
        ? this.accession.substring(0, 3)
        : null;
      var needsLocations = accessionPrefix === "NC_";

      var config =
        needsLocations && this.locations
          ? { params: { locations: this.locations } }
          : {};

      var self = this;

      MutalyzerService.relatedReferences(this.accession, config)
        .then(function (response) {
          if (response.data) {
            self.progress = false;
            self.related = response.data;
          }
        })
        .catch(function (error) {
          self.progress = false;

          if (error.response && error.response.status === 500) {
            if (retryCount < 2) {
              self.retryTimeoutId = setTimeout(
                function () {
                  self.get_related_references_retriever(retryCount + 1);
                },
                1000 * (retryCount + 1),
              );
              return;
            }
            self.related = {
              error: "Server error occurred. Please try again later.",
            };
          } else if (error.message === "Network Error") {
            if (retryCount < 2) {
              self.retryTimeoutId = setTimeout(
                function () {
                  self.get_related_references_retriever(retryCount + 1);
                },
                1000 * (retryCount + 1),
              );
              return;
            }
            self.related = {
              error:
                "Network error. Please check your connection and try again.",
            };
          } else {
            self.related = {
              error: "Failed to load related references.",
            };
          }
        });
    },

    retryLoadRelated: function () {
      this.progress = true;
      this.related = null;
      this.get_related_references_retriever();
    },

    get_accession: function () {
      if (
        this.normalized_response &&
        this.normalized_response.normalized_model &&
        this.normalized_response.normalized_model.reference
      ) {
        this.accession = this.normalized_response.normalized_model.reference.id;
      }
    },

    get_locations: function () {
      if (!this.accession) {
        return null;
      }

      var accessionPrefix = this.accession.substring(0, 3);

      if (accessionPrefix !== "NC_") {
        return null;
      }

      if (
        !this.normalized_response ||
        !this.normalized_response.normalized_model
      ) {
        return null;
      }

      var coordSystem =
        this.normalized_response.normalized_model.coordinate_system;

      if (coordSystem === "g") {
        return this.getGenomicLocations();
      }
      if (coordSystem !== "c" && coordSystem !== "n") {
        return null;
      }

      var selectorData = this.getSelectorData(this.normalized_response);
      var exons = selectorData.exons;
      var cds = selectorData.cds;
      var inverted = selectorData.inverted;

      if (!exons) {
        return null;
      }

      var isNoncoding = coordSystem === "n";
      var variants = this.normalized_response.normalized_model.variants;
      var locationStrings = [];
      var self = this;

      variants.forEach(function (variant) {
        if (!variant.location) {
          return;
        }

        var location = variant.location;

        if (location.type === "point") {
          var coding = self.pointToCoding(location);
          var coordinate;

          if (isNoncoding) {
            coordinate = self.noncodingToCoordinate(
              [coding[0], coding[1]],
              exons,
              inverted,
            );
          } else {
            coordinate = self.codingToCoordinate(coding, exons, cds, inverted);
          }

          locationStrings.push(String(coordinate));
        } else if (location.type === "range") {
          var startCoding = self.pointToCoding(location.start);
          var endCoding = self.pointToCoding(location.end);
          var startCoord, endCoord;

          if (isNoncoding) {
            startCoord = self.noncodingToCoordinate(
              [startCoding[0], startCoding[1]],
              exons,
              inverted,
            );
            endCoord = self.noncodingToCoordinate(
              [endCoding[0], endCoding[1]],
              exons,
              inverted,
            );
          } else {
            startCoord = self.codingToCoordinate(
              startCoding,
              exons,
              cds,
              inverted,
            );
            endCoord = self.codingToCoordinate(endCoding, exons, cds, inverted);
          }

          var min = Math.min(startCoord, endCoord);
          var max = Math.max(startCoord, endCoord);
          locationStrings.push(min + "_" + max);
        }
      });

      return locationStrings.join(";");
    },

    getGenomicLocations: function () {
      var variants = this.normalized_response.normalized_model.variants;

      if (!variants || variants.length === 0) {
        return null;
      }

      var locationStrings = [];
      var self = this;

      variants.forEach(function (variant) {
        if (!variant.location) {
          return;
        }

        var location = variant.location;

        if (location.type === "point") {
          var pos = self.getGenomicPosition(location);
          if (pos !== null) {
            locationStrings.push(String(pos));
          }
        } else if (location.type === "range") {
          var startPos = self.getGenomicPosition(location.start);
          var endPos = self.getGenomicPosition(location.end);

          if (startPos !== null && endPos !== null) {
            var min = Math.min(startPos, endPos);
            var max = Math.max(startPos, endPos);
            locationStrings.push(min + "_" + max);
          }
        }
      });

      if (locationStrings.length === 0) {
        return null;
      }

      return locationStrings.join(";");
    },

    getGenomicPosition: function (point) {
      if (point && point.position !== undefined) {
        return point.position;
      }
      return null;
    },

    getSelector: function () {
      if (
        this.normalized_response &&
        this.normalized_response.normalized_model &&
        this.normalized_response.normalized_model.reference &&
        this.normalized_response.normalized_model.reference.selector
      ) {
        return this.normalized_response.normalized_model.reference.selector.id;
      }
      return null;
    },

    getReferenceId: function () {
      if (
        this.normalized_response &&
        this.normalized_response.normalized_model &&
        this.normalized_response.normalized_model.reference
      ) {
        return this.normalized_response.normalized_model.reference.id;
      }
      return null;
    },

    determineSelectorId: function (isAssembly, targetAccession) {
      var referenceId = this.getReferenceId();
      var hasSelector = this.getSelector();

      var refPrefix = this.getAccessionPrefix(referenceId);
      var targetPrefix = this.getAccessionPrefix(targetAccession);

      // ENST reference -> Map to ENSG using ENST as selector
      if (refPrefix === "ENST" && targetPrefix === "ENSG") {
        return referenceId;
      }

      // ENST reference -> Map to NG_ using NM_ from transcripts as selector
      if (refPrefix === "ENST" && targetPrefix === "NG_") {
        var nmSelector = this.findFirstTranscriptSelector();
        if (nmSelector) {
          return nmSelector;
        }
        if (hasSelector && this.isTranscriptSelector(hasSelector)) {
          return hasSelector;
        }
        return null;
      }

      // NG_ reference -> Map using transcript from related
      if (refPrefix === "NG_") {
        var transcriptSelector = this.findFirstTranscriptSelector();
        if (transcriptSelector) {
          if (targetPrefix === "ENSG") {
            var enstSelector = this.findENSTForTranscript(transcriptSelector);
            if (enstSelector) {
              return enstSelector;
            }
          }
          return transcriptSelector;
        }

        if (hasSelector && this.isTranscriptSelector(hasSelector)) {
          if (targetPrefix === "ENSG") {
            var enstForSelector = this.findENSTForTranscript(hasSelector);
            if (enstForSelector) {
              return enstForSelector;
            }
          }
          return hasSelector;
        }
        return null;
      }

      // NC_ reference
      if (refPrefix === "NC_") {
        // NC_ with transcript selector
        if (hasSelector && this.isTranscriptSelector(hasSelector)) {
          if (targetPrefix === "NG_") {
            return hasSelector;
          }
          if (targetPrefix === "ENSG") {
            var enstForNc = this.findENSTForTranscript(hasSelector);
            if (enstForNc) {
              return enstForNc;
            }
          }
          // For ENST targets, find the corresponding ENST for the current selector
          if (targetPrefix === "ENST") {
            var enstForMapping = this.findENSTForTranscript(hasSelector);
            if (enstForMapping) {
              return enstForMapping;
            }
          }
          // For transcript targets (NM_, NR_, etc.), use the selector
          if (this.isTranscriptSelector(targetAccession)) {
            return hasSelector;
          }
          // For assembly targets (NC_), use the selector for liftover
          if (targetPrefix === "NC_") {
            return hasSelector;
          }
        }
        // NC_ without transcript selector - cannot map to gene-level or transcript references
        return null;
      }

      // Default logic for assemblies
      if (isAssembly) {
        if (!referenceId.startsWith("LRG_") && hasSelector) {
          return hasSelector;
        }

        if (this.canBeUsedAsSelector(referenceId)) {
          return referenceId;
        }

        return null;
      }

      // For other cases, only return targetAccession if it can be used as a selector
      if (this.isTranscriptSelector(targetAccession)) {
        return targetAccession;
      }

      return null;
    },

    isTranscriptSelector: function (accession) {
      if (!accession) {
        return false;
      }
      var validPrefixes = ["NM_", "NR_", "XM_", "XR_"];
      for (var i = 0; i < validPrefixes.length; i++) {
        if (accession.startsWith(validPrefixes[i])) {
          return true;
        }
      }
      return false;
    },

    findFirstTranscriptSelector: function () {
      if (!this.related || !this.related.genes) {
        return null;
      }

      for (var g = 0; g < this.related.genes.length; g++) {
        var gene = this.related.genes[g];
        if (!gene.transcripts) {
          continue;
        }

        for (var t = 0; t < gene.transcripts.length; t++) {
          var transcript = gene.transcripts[t];
          if (!transcript.providers) {
            continue;
          }

          for (var p = 0; p < transcript.providers.length; p++) {
            var provider = transcript.providers[p];
            var acc = provider.transcript_accession;
            if (acc && this.isTranscriptSelector(acc)) {
              return acc;
            }
          }
        }
      }

      return null;
    },

    findENSTForTranscript: function (transcriptAccession) {
      if (!this.related || !this.related.genes || !transcriptAccession) {
        return null;
      }

      for (var g = 0; g < this.related.genes.length; g++) {
        var gene = this.related.genes[g];
        if (!gene.transcripts) {
          continue;
        }

        for (var t = 0; t < gene.transcripts.length; t++) {
          var transcript = gene.transcripts[t];
          if (!transcript.providers) {
            continue;
          }

          var hasTranscript = false;
          for (var p = 0; p < transcript.providers.length; p++) {
            if (
              transcript.providers[p].transcript_accession ===
              transcriptAccession
            ) {
              hasTranscript = true;
              break;
            }
          }

          if (hasTranscript) {
            for (var q = 0; q < transcript.providers.length; q++) {
              var acc = transcript.providers[q].transcript_accession;
              if (acc && acc.startsWith("ENST")) {
                return acc;
              }
            }
          }
        }
      }

      return null;
    },

    canBeUsedAsSelector: function (referenceId) {
      return this.isTranscriptSelector(referenceId);
    },

    getAccessionPrefix: function (accession) {
      if (!accession) {
        return null;
      }

      var acc = accession.toUpperCase();

      if (acc.startsWith("ENSG")) return "ENSG";
      if (acc.startsWith("ENST")) return "ENST";
      if (acc.startsWith("ENSP")) return "ENSP";

      var match = acc.match(/^([A-Z]{2}_)/);
      if (match) {
        return match[1];
      }

      return null;
    },

    map: function (targetAccession, isAssembly) {
      if (isAssembly === undefined) {
        isAssembly = false;
      }

      this.mapping_errors[targetAccession] = null;
      this.loading_accessions[targetAccession] = true;

      var selectorId = this.determineSelectorId(isAssembly, targetAccession);

      if (!selectorId) {
        this.handleMappingError(targetAccession, {
          details: "No valid selector available for mapping.",
        });
        return;
      }

      var mapParams = this.buildMapParams(targetAccession, selectorId);
      var self = this;

      MutalyzerService.map(mapParams)
        .then(function (response) {
          self.handleMappingSuccess(targetAccession, response);
        })
        .catch(function (error) {
          self.handleMappingError(targetAccession, error);
        });
    },

    buildMapParams: function (targetAccession, selectorId) {
      return {
        description: this.getOriginalDescription(),
        reference_id: targetAccession,
        selector_id: selectorId,
        slice_to: "transcript",
        filter_out: false,
      };
    },

    handleMappingSuccess: function (targetAccession, response) {
      if (response.data) {
        this.loading_accessions[targetAccession] = false;
        this.mapped_descriptions[targetAccession] = response.data.mapped_description;
      }
    },

    handleMappingError: function (targetAccession, error) {
      this.loading_accessions[targetAccession] = false;

      var errorData;

      if (error.details) {
        errorData = { errors: [error] };
      } else if (error.response) {
        if (
          error.response.status === 422 &&
          error.response.data &&
          error.response.data.custom
        ) {
          errorData = error.response.data.custom;
        } else {
          errorData = {
            errors: [{ details: "Some response error occurred." }],
          };
        }
      } else if (error.request) {
        errorData = {
          errors: [{ details: "Some connection or server error occurred." }],
        };
      } else {
        errorData = { errors: [{ details: "Some error occurred." }] };
      }

      // Wrap in errors array for consistent template rendering
      this.mapping_errors[targetAccession] = errorData;
    },

    canMapToAssembly: function () {
      if (
        !this.normalized_response ||
        !this.normalized_response.normalized_model ||
        !this.normalized_response.normalized_model.reference
      ) {
        return false;
      }

      var referenceId = this.normalized_response.normalized_model.reference.id;
      var hasSelector = this.getSelector();

      return (
        (!referenceId.startsWith("LRG_") && hasSelector) ||
        this.canBeUsedAsSelector(referenceId)
      );
    },

    canMapToSpecificAssembly: function (assemblyAccession) {
      if (!this.canMapToAssembly()) {
        return false;
      }

      // Don't show Map button if the target is the same as the source reference
      var referenceId = this.getReferenceId();
      if (referenceId === assemblyAccession) {
        return false;
      }

      return true;
    },

    canMapToReference: function (targetAccession) {
      var selectorId = this.determineSelectorId(false, targetAccession);
      return selectorId !== null;
    },

    getOriginalDescription: function () {
      if (
        this.normalized_response &&
        this.normalized_response.input_description
      ) {
        return this.normalized_response.input_description;
      }
      return null;
    },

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

    hgncUrl: function (id) {
      return (
        "https://genenames.org/data/gene-symbol-report/#!/hgnc_id/HGNC:" +
        encodeURIComponent(id)
      );
    },

    ensemblUrl: function (id) {
      return "https://www.ensembl.org/id/" + encodeURIComponent(id);
    },

    nuccoreUrl: function (acc) {
      return "https://www.ncbi.nlm.nih.gov/nuccore/" + encodeURIComponent(acc);
    },

    ncbiProteinUrl: function (acc) {
      return "https://www.ncbi.nlm.nih.gov/protein/" + encodeURIComponent(acc);
    },

    ncbiGeneUrl: function (gid) {
      return "https://www.ncbi.nlm.nih.gov/gene/" + encodeURIComponent(gid);
    },

    hgncTip: function (id) {
      return "Open HGNC page for HGNC:" + id;
    },

    ensemblTip: function (id) {
      return "Open Ensembl for " + id;
    },

    nuccoreTip: function (acc) {
      return "Open NCBI nuccore for " + acc;
    },

    proteinTip: function (acc) {
      return "Open NCBI protein for " + acc;
    },

    ncbiGeneTip: function (gid) {
      return "Open NCBI Gene " + gid;
    },

    linkForIdentifier: function (id, providerName) {
      var a = String(id || "").toUpperCase();
      var p = String(providerName || "").toUpperCase();

      if (
        p === "ENSEMBL" ||
        a.startsWith("ENSG") ||
        a.startsWith("ENST") ||
        a.startsWith("ENSP")
      ) {
        return {
          href: this.ensemblUrl(id),
          tip: this.ensemblTip(id),
          aria: "Open Ensembl page",
        };
      }

      if (
        a.startsWith("NP_") ||
        a.startsWith("XP_") ||
        a.startsWith("YP_") ||
        a.startsWith("WP_")
      ) {
        return {
          href: this.ncbiProteinUrl(id),
          tip: this.proteinTip(id),
          aria: "Open NCBI protein page",
        };
      }

      if (
        p === "NCBI" ||
        a.startsWith("NG_") ||
        a.startsWith("NM_") ||
        a.startsWith("NR_") ||
        a.startsWith("XR_") ||
        a.startsWith("XM_") ||
        a.startsWith("NC_") ||
        a.startsWith("NT_") ||
        a.startsWith("NW_")
      ) {
        return {
          href: this.nuccoreUrl(id),
          tip: this.nuccoreTip(id),
          aria: "Open NCBI nuccore page",
        };
      }

      return {
        href: this.nuccoreUrl(id),
        tip: this.nuccoreTip(id),
        aria: "Open NCBI nuccore page",
      };
    },

    getNcbiGeneId: function (gene) {
      if (!gene || !gene.providers) {
        return null;
      }

      for (var i = 0; i < gene.providers.length; i++) {
        var provider = gene.providers[i];
        var name = String(provider.name || "").toUpperCase();
        if (name === "NCBI" && provider.id) {
          return provider.id;
        }
      }

      return null;
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>
