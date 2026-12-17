<template>
  <v-container>
    <v-row>
      <v-col xs12>
        <h1 class="text-headline-large mt-10">Experimental Normalizer</h1>
        <p>Using the algebra based extractor.</p>
        <v-sheet elevation="2" class="pa-5 mt-10">
          <div class="d-flex justify-end">
            <v-menu open-on-hover content-class="elevation-2">
              <template #activator="{ props }">
                <v-btn color="blue" icon variant="plain" v-bind="props">
                  <v-icon>mdi-dots-vertical</v-icon>
                </v-btn>
              </template>

              <v-list>
                <v-list-item class="text-right">
                  <v-btn size="small" variant="text" color="primary" @click="switchMode()">{{
                    getSwitchText()
                  }}</v-btn>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
          <v-row v-if="mode == 'hgvs'" class="pt-2 pr-5 pl-5">
            <v-text-field
              ref="refInputDescriptionTextBox"
              v-model="inputDescriptionTextBox"
              class="pa-0 ma-0"
              :rules="rules"
              :label="inputDescriptionTextBoxLabel"
              :clearable="true"
              autofocus
              @keydown.enter="
                $router.push({
                  name: 'NormalizerAlt',
                  params: { descriptionRouter: inputDescriptionTextBox },
                })
              "
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'hgvs'" class="pl-5 pr-5 mt-2">
            <div class="examples-list">
              <span class="example-text">Examples:</span>
              <span
                v-for="(example, index) in descriptionExamples"
                :key="index"
                class="example-item"
                @click.prevent="selectDescriptionExample(index)"
                >{{ example }}</span
              >
            </div>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pt-2 pr-5 pl-5">
            <v-text-field
              v-model="sequence"
              class="pa-0 ma-0"
              :rules="rules"
              label="Reference Sequence"
              :clearable="true"
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pl-5 pr-5">
            <v-text-field
              ref="refInputDescriptionTextBox"
              v-model="inputDescriptionTextBox"
              class="pa-0 ma-0"
              :rules="rules"
              label="Variants"
              :clearable="true"
            ></v-text-field>
          </v-row>

          <v-row v-if="mode == 'sequence'" class="pl-5">
            <div class="examples-list">
              <span class="example-link" @click="setSequenceExample()"
                >Example</span
              >
            </div>
          </v-row>

          <v-row class="pl-5 pb-5">
            <v-btn
              ref="normalize"
              class="mt-5"
              color="primary"
              :disabled="!valid"
              :to="{
                name: 'NormalizerAlt',
                params: { descriptionRouter: inputDescriptionTextBox },
                query: getParams(),
              }"
            >
              Normalize
            </v-btn>
          </v-row>
        </v-sheet>

        <v-overlay contained v-model="loadingOverlay" class="align-center justify-center">
          <div class="text-center">
            <v-progress-circular :size="50" indeterminate></v-progress-circular>
            <div class="mt-5">
              <v-btn @click="loadingOverlay = false"> Cancel </v-btn>
            </div>
          </div>
        </v-overlay>

        <v-alert
          v-if="isNormalized()"
          ref="successAlert"
          class="mt-10 mb-0"
          elevation="2"
          prominent
          rounded="0"
          :color="getNormalizedColor()"
          type="success"
        >
          <v-row align="center">
            <v-col class="grow">
              <Description
                :description="response.normalized_description"
                :tooltip="
                  response.normalized_description != inputDescription
                    ? 'Different than the input description'
                    : 'Same as the input description'
                "
                :css_class="
                  response.normalized_description != inputDescription
                    ? 'corrected-description-link-reverse'
                    : 'ok-description-link-reverse'
                "
                :to_name="'NormalizerAlt'"
                :to_params="{
                  descriptionRouter: response.normalized_description,
                }"
                :to_query="getParams()"
              />
            </v-col>
            <v-col v-if="infoMessages()" cols="auto">
              <v-tooltip location="bottom">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="plain"
                    @click="showCorrections = !showCorrections"
                  >
                    <v-icon>
                      mdi-details {{ showCorrections ? "mdi-rotate-180" : "" }}
                    </v-icon>
                  </v-btn>
                </template>
                <span>{{ showCorrections ? "Hide" : "See" }} Details</span>
              </v-tooltip>
            </v-col>
          </v-row>
        </v-alert>

        <v-alert
          v-if="connectionErrors"
          prominent
          type="error"
          elevation="2"
          rounded="0"
          class="mt-10"
          icon="mdi-network-off-outline"
          color="grey-darken-4"
        >
          <v-row align="center">
            <v-col class="grow">
              {{ connectionErrors.details }}
            </v-col>
          </v-row>
        </v-alert>

        <v-alert
          v-if="response && response.errors"
          prominent
          type="error"
          variant="tonal"
          border="start"
          elevation="2"
          rounded="0"
          class="mt-10 mb-0"
        >
          <v-row align="center">
            <v-col class="grow font-weight-medium"
              >Description could not be interpreted</v-col
            >
            <v-col v-if="infoMessages()" cols="auto">
              <v-tooltip location="bottom">
                <template #activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="plain"
                    @click="showCorrections = !showCorrections"
                  >
                    <v-icon>
                      mdi-details {{ showCorrections ? "mdi-rotate-180" : "" }}
                    </v-icon>
                  </v-btn>
                </template>
                <span>{{ showCorrections ? "Hide" : "See" }} Details</span>
              </v-tooltip>
            </v-col>
          </v-row>
        </v-alert>

        <v-expand-transition>
          <v-sheet
            v-if="(infoMessages() && showCorrections) || errorsEncountered()"
            elevation="2"
          >
            <v-expand-transition>
              <v-sheet
                v-if="infoMessages() && showCorrections"
                ref="refCorrections"
                class="pt-5 pr-10 pb-5 pl-10"
                color="surface-1"
              >
                <div v-if="correctionsPerformed()" class="text-uppercase">
                  Input Description
                </div>
                <div
                  v-if="correctionsPerformed()"
                  :class="getInputDescriptionClass()"
                >
                  {{ inputDescription }}
                </div>
                <div v-if="response.infos">
                  <div class="text-uppercase">Corrections / Info Messages</div>
                  <v-alert
                    v-for="(info, index) in response.infos"
                    :key="index"
                    color="info-1"
                    border-color="ink-blue"
                    rounded="0"
                    border="start"
                    class="ml-2"
                  >
                    {{ getMessage(info) }}
                  </v-alert>
                </div>
                <div v-if="correctionsPerformed() && showCorrections">
                  <div class="text-uppercase">Corrected Description</div>
                  <div :class="getCorrectedDescriptionClass()">
                    {{ response.corrected_description }}
                  </div>
                </div>
              </v-sheet>
            </v-expand-transition>

            <v-sheet
              v-if="errorsEncountered()"
              class="pt-10 pr-10 pb-8 pl-10"
              color="error-1"
            >
              <v-alert
                v-for="(error, index) in response.errors"
                :key="index"
                color="error"
                variant="tonal"
                rounded="0"
                border="start"
              >
                <div v-if="syntaxError()">
                  <SyntaxError :error-model="getSyntaxError()" />
                </div>
                <div v-else>
                  {{ getMessage(error) }}
                </div>
              </v-alert>
            </v-sheet>
          </v-sheet>
        </v-expand-transition>

        <v-expansion-panels
          v-if="response && (response.dna || response.rna || response.protein)"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="consequences_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Biological Information Transfer</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <div
                  v-if="
                    response &&
                    response.equivalent_descriptions &&
                    response.equivalent_descriptions.g
                  "
                >
                  <div class="text-uppercase">Genomic Description</div>
                  <Description
                    :description="
                      response.equivalent_descriptions.g[0].description
                    "
                    :css_class="'ok-description-link'"
                    :to_name="'NormalizerAlt'"
                    :to_params="{
                      descriptionRouter:
                        response.equivalent_descriptions.g[0].description,
                    }"
                  />
                </div>

                <div v-if="response.rna && response.rna.errors">
                  <div class="text-uppercase">Predictions</div>
                  <v-sheet>
                    <v-alert
                      v-for="(error, index) in response.rna.errors"
                      :key="index"
                      color="error"
                      variant="tonal"
                      rounded="0"
                      border="start"
                    >
                      <div>
                        {{ getMessage(error) }}
                      </div>
                    </v-alert>
                  </v-sheet>
                </div>

                <div v-if="response.rna && response.rna.description">
                  <div class="text-uppercase">Predicted RNA Description</div>
                  <Description
                    :description="response.rna.description"
                    :css_class="'ok-description-link'"
                    :to_name="'NormalizerAlt'"
                    :to_params="{ descriptionRouter: response.rna.description }"
                  />
                </div>

                <div v-if="response.dna && response.dna.errors">
                  <div class="text-uppercase">Predicted DNA description</div>
                  <v-sheet>
                    <v-alert
                      v-for="(error, index) in response.dna.errors"
                      :key="index"
                      color="error"
                      variant="tonal"
                      rounded="0"
                      border="start"
                    >
                      <div>
                        {{ getMessage(error) }}
                      </div>
                    </v-alert>
                  </v-sheet>
                </div>

                <div v-if="response.dna && response.dna.description">
                  <div class="text-uppercase">Predicted DNA Description</div>
                  <Description
                    :description="response.dna.description"
                    :css_class="'ok-description-link'"
                    :to_name="'NormalizerAlt'"
                    :to_params="{ descriptionRouter: response.dna.description }"
                  />
                </div>

                <div v-if="response.protein && response.protein.description">
                  <div class="text-uppercase">Predicted Protein Description</div>
                  <Description
                    :description="response.protein.description"
                    :css_class="'ok-description-link'"
                    :to_name="'NormalizerAlt'"
                    :to_params="{
                      descriptionRouter: response.protein.description,
                    }"
                  />
                  <AffectedProtein
                    v-if="response.protein && response.protein.description"
                    :protein="response.protein"
                  />
                </div>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="showTranscripts()"
          class="mt-5 mb-5"
          :model-value="equivalent_open"
        >
          <v-expansion-panel>
            <v-expansion-panel-title class="text-uppercase">Other Annotated Transcripts</v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="pt-5">
                <v-sheet
                  v-for="equivalent in getEquivalentDescriptions(
                    response.equivalent_descriptions,
                  )"
                  :key="equivalent.type"
                >
                  <div class="text-uppercase">{{ equivalent.type }}</div>
                  <v-sheet
                    v-for="(e_d, index) in equivalent.descriptions"
                    :key="index"
                  >
                    <v-hover v-slot="{ isHovering, props }">
                      <v-sheet
                        v-bind="props"
                        :color="isHovering ? 'surface-3' : ''"
                        class="pa-2 ma-1"
                      >
                        <Description
                          :description="e_d.description"
                          :css_class="'ok-description-link'"
                          :to_name="'Normalizer'"
                          :to_params="{
                            descriptionRouter: e_d.description,
                          }"
                          :tag="e_d.tag"
                          :selector="e_d.selector"
                        />
                      </v-sheet>
                    </v-hover>
                    <v-divider
                      v-if="index != equivalent.descriptions.length - 1"
                    ></v-divider>
                  </v-sheet>
                </v-sheet>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="
            response &&
            response.normalized_description &&
            response.normalized_model
          "
          rounded="0"
          class="mt-5 mb-5"
        >
          <v-expansion-panel
            v-if="response.view_corrected || response.view_normalized"
          >
            <template #title
              ><span class="text-uppercase">View Variants Sequence Overview</span></template
            >
            <template #text>
              <div class="pt-2 pb-2">
                <div
                  v-if="
                    response.corrected_description !=
                    response.normalized_description
                  "
                >
                  <div class="text-uppercase">Input</div>
                  <ViewVariantsCore
                    :view="response.view_corrected"
                    :d_id="'corrected'"
                    :selector="response.selector_short"
                    :c_s_var="get_c_s_var()"
                    :c_s_seq="get_c_s_seq()"
                    class="mt-5 mb-5"
                  />
                </div>
                <div
                  v-if="
                    response.corrected_description !=
                    response.normalized_description
                  "
                  class="text-uppercase"
                >
                  Output
                </div>
                <ViewVariantsCore
                  v-if="response.normalized_description"
                  :view="response.view_normalized"
                  :influence="response.influence"
                  :d_id="'normalized'"
                  :selector="response.selector_short"
                  :c_s_var="get_c_s_var()"
                  :c_s_seq="get_c_s_seq()"
                />
              </div>
            </template>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="
            response &&
            (response.supremal || response.dot || response.minimal_descriptions)
          "
          rounded="0"
          class="mt-5 mb-5"
        >
          <v-expansion-panel>
            <template #title
              ><span class="text-uppercase">Internals</span></template
            >
            <template #text>
              <div class="pl-5">
                <div class="text-uppercase">Supremal variant</div>
                <div class="pl-5 pr-5">
                  <div class="text-uppercase">HGVS</div>
                  <Description
                    :description="response.supremal.hgvs"
                    :css_class="'ok-description-link'"
                    :to_name="'NormalizerAlt'"
                    :to_params="{ descriptionRouter: response.supremal.hgvs }"
                    :to_query="getParams()"
                  />
                  <div class="text-uppercase">SPDI</div>
                  <Description
                    :description="response.supremal.spdi"
                    :css_class="'ok-description'"
                  />
                </div>
              </div>

              <v-expansion-panels
                v-if="response.view_local_supremal"
                multiple
                flat
                rounded="0"
                class="mt-5"
              >
                <v-expansion-panel>
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">View Local Supremal Variants</span></template
                  >
                  <template #text>
                    <div class="text-uppercase"></div>
                    <ViewVariantsCore
                      :view="response.view_local_supremal"
                      :d_id="'local_supremal'"
                    />
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.dot"
                multiple
                flat
                rounded="0"
              >
                <v-expansion-panel id="dot-graph-container">
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">Minimal Representations Graph</span></template
                  >
                  <template #text>
                    <div class="mt-5">
                      <DotGraph :dottext="response.dot" />
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.dot_complement"
                multiple
                flat
              >
                <v-expansion-panel id="dot-graph-container">
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">Minimal Representations Graph Complement</span></template
                  >
                  <template #text>
                    <div class="mt-5">
                      <DotGraph :dottext="response.dot_complement" />
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>

              <v-expansion-panels
                v-if="response && response.minimal_descriptions"
                multiple
                flat
                rounded="0"
              >
                <v-expansion-panel>
                  <template #title
                    ><span class="text-uppercase text-ink-blue-grey">{{ minimalTitle() }}</span></template
                  >
                  <template #text>
                    <div class="pt-5">
                      <div
                        v-for="(
                          minimal_description, index
                        ) in response.minimal_descriptions"
                        :key="index"
                      >
                        <Description
                          :description="minimal_description"
                          :css_class="'ok-description-link'"
                          :to_name="'NormalizerAlt'"
                          :to_params="{ descriptionRouter: minimal_description }"
                          :to_query="getParams()"
                        />
                      </div>
                    </div>
                  </template>
                </v-expansion-panel>
              </v-expansion-panels>
            </template>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels
          v-if="response && response.back_translated_descriptions"
          rounded="0"
          class="mt-5 mb-5"
          :model-value="back_translated_open"
        >
          <v-expansion-panel>
            <template #title
              ><span class="text-uppercase">Back Translated Descriptions</span></template
            >
            <template #text>
              <div class="pt-5">
                <div
                  v-for="(
                    equivalentDescription, index
                  ) in response.back_translated_descriptions"
                  :key="index"
                >
                  <router-link
                    class="ok-description-link"
                    :to="{
                      name: 'NormalizerAlt',
                      params: { descriptionRouter: equivalentDescription },
                    }"
                    >{{ equivalentDescription }}</router-link
                  >
                </div>
              </div>
            </template>
          </v-expansion-panel>
        </v-expansion-panels>

        <v-expansion-panels v-if="response" flat class="mt-10 mb-10">
          <v-expansion-panel>
            <template #title>Raw Response</template>
            <template #text>
              <JsonPretty :summary="response" />
            </template>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { defineAsyncComponent } from "vue";
import MutalyzerService from "../services/MutalyzerService.js";
import JsonPretty from "../components/JsonPretty.vue";
import SyntaxError from "../components/SyntaxError.vue";
import ViewVariantsCore from "../components/ViewVariantsCore.vue";
import Description from "../components/Description.vue";
import AffectedProtein from "../components/AffectedProtein.vue";

export default {
  components: {
    JsonPretty,
    SyntaxError,
    ViewVariantsCore,
    Description,
    // Graphviz is large: load it when a graph is first shown.
    DotGraph: defineAsyncComponent(() => import("../components/DotGraph.vue")),
    AffectedProtein,
  },
  props: ["descriptionRouter"],
  data: () => ({
    valid: true,
    inputDescriptionTextBox: null,
    rules: [(value) => !!value || "Required."],
    inputDescriptionTextBoxLabel: "HGVS Description",
    descriptionExamples: [
      "NC_000007.14:g.117530938del",
      "NC_000007.14:g.117548635dup",
      "NC_000007.14:g.117518409_117518410insTA",
    ],
    loadingOverlay: false,
    inputDescription: null, // The description for which the most recent call was sent.
    response: null,
    connectionErrors: null,
    showCorrections: false,
    sequence: null,
    only_variants: false,
    mode: "hgvs",
    equivalent_open: 0,
    consequences_open: 1,
    back_translated_open: 1,
  }),
  watch: {
    $route() {
      this.run();
    },
  },
  created: function () {
    this.run();
  },
  methods: {
    run: function () {
      this.setRouterParams();
      this.normalize();
    },
    setRouterParams: function () {
      if (
        this.descriptionRouter &&
        this.descriptionRouter.length !== 0 &&
        !this.$route.query.only_variants &&
        !this.$route.query.sequence
      ) {
        this.inputDescriptionTextBox = this.descriptionRouter;
        this.mode = "hgvs";
      } else if (
        this.descriptionRouter &&
        this.descriptionRouter.length !== 0 &&
        this.$route.query.only_variants &&
        this.$route.query.sequence &&
        this.$route.query.sequence.length !== 0
      ) {
        this.inputDescriptionTextBox = this.descriptionRouter;
        this.only_variants = this.$route.query.only_variants;
        this.sequence = this.$route.query.sequence;
        this.mode = "sequence";
      } else if (
        !this.descriptionRouter &&
        !this.$route.query.only_variants &&
        !this.$route.query.sequence
      ) {
        this.mode = "hgvs";
      } else {
        this.$router.push({
          name: "NormalizerAlt",
        });
      }
    },
    normalize: function () {
      if (this.mode == "hgvs") {
        this.normalizeHgvs();
      } else if (this.mode == "sequence") {
        this.normalizeSequence();
      }
    },
    normalizeHgvs: function () {
      if (this.inputDescriptionTextBox !== null) {
        this.loadingOverlay = true;
        this.inputDescription = null;
        this.response = null;
        this.connectionErrors = null;
        this.showCorrections = false;
        this.inputDescriptionTextBox = this.inputDescriptionTextBox.trim();

        MutalyzerService.normalizeAltHgvs(this.inputDescriptionTextBox)
          .then((response) => {
            if (response.data) {
              this.loadingOverlay = false;
              this.response = response.data;
              this.inputDescription = this.inputDescriptionTextBox;
              if (this.isNormalized()) {
                this.$nextTick(() => {
                  this.$refs.successAlert.$el.scrollIntoView({ behavior: 'smooth' });
                });
                this.openPanels();
              }
            }
          })
          .catch((error) => {
            this.loadingOverlay = false;
            if (error.response) {
              if (
                error.response.status == 422 &&
                error.response.data &&
                error.response.data.custom
              ) {
                this.response = error.response.data.custom;
              } else {
                this.connectionErrors = {
                  details: "Some response error occured.",
                };
              }
            } else if (error.request) {
              this.connectionErrors = {
                details: "Some connection or server error occured.",
              };
            } else {
              this.connectionErrors = { details: "Some error occured." };
            }
          });
      }
    },
    normalizeSequence: function () {
      if (this.inputDescriptionTextBox !== null) {
        this.loadingOverlay = true;
        this.inputDescription = null;
        this.response = null;
        this.connectionErrors = null;
        this.showCorrections = false;
        this.inputDescriptionTextBox = this.inputDescriptionTextBox.trim();

        MutalyzerService.normalizeAltSequence(
          this.inputDescriptionTextBox,
          this.getParams(),
        )
          .then((response) => {
            if (response.data) {
              this.loadingOverlay = false;
              this.response = response.data;
              this.inputDescription = this.inputDescriptionTextBox;
              if (this.isNormalized()) {
                this.$nextTick(() => {
                  this.$refs.successAlert.$el.scrollIntoView({ behavior: 'smooth' });
                });
              }
            }
          })
          .catch((error) => {
            this.loadingOverlay = false;
            if (error.response) {
              if (
                error.response.status == 422 &&
                error.response.data &&
                error.response.data.custom
              ) {
                this.response = error.response.data.custom;
              } else {
                this.connectionErrors = {
                  details: "Some response error occured.",
                };
              }
            } else if (error.request) {
              this.connectionErrors = {
                details: "Some connection or server error occured.",
              };
            } else {
              this.connectionErrors = { details: "Some error occured." };
            }
          });
      }
    },
    isNormalized: function () {
      if (this.response && this.response.normalized_description) {
        return true;
      } else {
        return false;
      }
    },
    getNormalizedColor: function () {
      if (this.isNormalized()) {
        if (this.response.normalized_description == this.inputDescription) {
          return "success";
        } else {
          return "info";
        }
      }
    },
    correctionsPerformed: function () {
      return (
        this.response &&
        this.response.corrected_description &&
        this.response.corrected_description != this.inputDescription
      );
    },
    infoMessages: function () {
      return this.response && this.response.infos;
    },
    syntaxError: function () {
      if (this.getSyntaxError()) {
        return true;
      } else {
        return false;
      }
    },
    getSyntaxError: function () {
      if (this.response && this.response.errors) {
        let errors = this.response.errors;
        if (
          (errors.length === 1 && errors[0].code === "ESYNTAXUEOF") ||
          errors[0].code === "ESYNTAXUC"
        ) {
          return errors[0];
        }
      }
    },
    errorsEncountered: function () {
      if (this.response && this.response.errors) {
        return true;
      } else {
        return false;
      }
    },
    getMessage: function (message) {
      if (message.details) {
        return message.details + " (" + message.code + ")";
      }
      return message;
    },
    getInputDescriptionClass: function () {
      if (this.response) {
        if (
          this.response.normalized_description &&
          this.response.normalized_description == this.inputDescription
        ) {
          return "ok-description";
        } else if (
          this.response.corrected_description &&
          this.response.corrected_description == this.inputDescription
        ) {
          return "normalized-description";
        } else if (
          this.response.corrected_description &&
          !this.response.errors
        ) {
          return "corrected-description";
        } else {
          return "error-description";
        }
      }
    },
    getCorrectedDescriptionClass: function () {
      if (this.response) {
        if (
          this.response.normalized_description &&
          this.response.corrected_description &&
          this.response.normalized_description ==
            this.response.corrected_description
        ) {
          return "ok-description";
        } else if (
          this.response.normalized_description &&
          this.response.corrected_description &&
          this.response.normalized_description != this.inputDescription
        ) {
          return "corrected-description";
        } else if (
          this.response.corrected_description &&
          this.response.errors
        ) {
          return "error-description";
        } else {
          return "description";
        }
      }
    },
    showReferenceInformation() {
      if (
        this.response &&
        this.response.corrected_description &&
        !this.response.only_variants
      ) {
        if (this.response.errors) {
          for (let error of this.response.errors) {
            if (
              error.code &&
              (error.code == "ERETR" || error.code == "ENOTINASSEMBLY")
            ) {
              return false;
            }
          }
        }
        return true;
      } else {
        return false;
      }
    },
    reset: function () {
      this.inputDescriptionTextBox = null;
      this.only_variants = false;
      this.sequence = null;
      this.response = null;
    },
    switchMode: function () {
      if (this.mode == "sequence") {
        this.mode = "hgvs";
        this.reset();
        if (this.$route.query.descriptionRouter) {
          this.$router.push({
            name: "NormalizerAlt",
          });
        }
      } else if (this.mode == "hgvs") {
        this.mode = "sequence";
        this.reset();
      }
    },
    getSwitchText: function () {
      if (this.mode == "hgvs") {
        return "Switch to sequence mode";
      } else if (this.mode == "sequence") {
        return "Switch to HGVS mode";
      }
    },
    getParams: function () {
      if (this.mode == "hgvs") {
        return {};
      } else if (this.mode == "sequence") {
        return {
          only_variants: true,
          sequence: this.sequence,
        };
      }
    },
    setSequenceExample: function () {
      this.inputDescriptionTextBox = "2del";
      this.sequence = "ATTAAC";
    },
    selectDescriptionExample: function (i) {
      this.inputDescriptionTextBox = this.descriptionExamples[i];
      this.$refs.refInputDescriptionTextBox.focus();
    },
    minimalTitle: function () {
      if (this.response.first_minimal) {
        return "First " + this.response.first_minimal + " Minimal Descriptions";
      } else {
        return "Minimal Descriptions";
      }
    },
    outputVariants: function (variants) {
      if (variants.length == 1) {
        return variants[0];
      }
      return variants.join(";");
    },
    openPanels: function () {
      if (
        this.response &&
        this.response.normalized_model &&
        (this.response.normalized_model.coordinate_system == "c" ||
          this.response.normalized_model.coordinate_system == "n" ||
          this.response.normalized_model.coordinate_system == "r")
      ) {
        this.consequences_open = 0;
      }
      if (
        this.response &&
        this.response.normalized_model &&
        this.response.normalized_model.coordinate_system == "p" &&
        this.response.back_translated_descriptions
      ) {
        this.back_translated_open = 0;
      }
    },
    showTranscripts: function () {
      if (this.response && this.response.equivalent_descriptions) {
        for (let c_s in this.response.equivalent_descriptions) {
          if (c_s == "c" || c_s == "n") {
            return true;
          }
        }
      }
      return false;
    },
    getEquivalentDescriptions: function (equivalent) {
      var c_s_mapping = {
        c: "Coding",
        n: "Noncoding",
      };
      var c_s_l = [];
      for (let c_s in c_s_mapping) {
        if (equivalent[c_s]) {
          let descriptions = [];
          for (let d in equivalent[c_s]) {
            descriptions.push(equivalent[c_s][d]);
          }
          c_s_l.push({
            type: c_s_mapping[c_s],
            descriptions: this.sortedEquivalent(descriptions),
          });
        }
      }
      return c_s_l;
    },
    sortedEquivalent: function (descriptions) {
      const sorted = [...descriptions].sort((a, b) => {
        if (a.tag && !b.tag) return -1;
        if (!a.tag && b.tag) return 1;
        if (a.description > b.description) return -1;
        if (a.description < b.description) return 1;
      });
      return sorted;
    },
    get_c_s_var: function () {
      if (
        this.response &&
        this.response.normalized_model &&
        this.response.normalized_model.coordinate_system
      ) {
        return this.response.normalized_model.coordinate_system + ".";
      }
      return null;
    },
    get_c_s_seq: function () {
      if (this.response && this.response.equivalent_descriptions) {
        for (let c_s in this.response.equivalent_descriptions) {
          if (c_s == "g") {
            return "g.";
          }
        }
      }
      return null;
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>
