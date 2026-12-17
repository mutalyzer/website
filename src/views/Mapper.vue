<template>
  <v-container>
    <v-row>
      <v-col xs12>
        <h1 class="text-headline-large mt-10">Mapper</h1>
        <v-expansion-panels flat expand-icon="mdi-help" collapse-icon="mdi-help">
          <v-expansion-panel>
            <v-expansion-panel-title class="text-overline" style="text-transform: none; font-size: 0.8125rem; min-height: 28px; padding: 4px 24px;">Map a description to another reference.</v-expansion-panel-title>
            <v-expansion-panel-text class="bg-surface-1">
              <p class="mt-5">
                The Mapper takes an interpretable description and a reference ID
                (which is related to the reference ID from the input
                description) as input. It maps the description to the provided
                reference sequence while incorporating reference differences,
                rather than simply lifting over variants. Additionally, a
                filtering procedure is available to handle variants introduced
                by reference sequence differences.
              </p>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
        <v-sheet elevation="2" class="pa-5 mt-10">
          <v-row>
            <div style="margin-bottom: 6px;">Map</div>
          </v-row>

          <v-divider></v-divider>

          <v-row class="pl-2 pr-2 mt-3">
            <v-col>
              <v-text-field
                v-model="description"
                :rules="rules"
                :hint="'NG_012337.1:g.7125G>T'"
                label="HGVS Description"
                :clearable="true"
                autofocus
              ></v-text-field>
            </v-col>
          </v-row>

          <v-row class="mt-0">
            <div style="margin-bottom: 6px;">To</div>
          </v-row>

          <v-divider></v-divider>

          <v-row class="pl-2 pr-2 mt-3">
            <v-col cols="12" sm="6" lg="6">
              <v-text-field
                v-model="reference_id"
                :rules="rules"
                :hint="'NG_012337.3'"
                label="Reference ID"
                :clearable="true"
              ></v-text-field>
            </v-col>

            <v-col cols="12" sm="6" lg="6">
              <v-combobox
                v-model="selector_id"
                :label="'Selector ID'"
                :hint="'E.g. NM_003002.4'"
                :items="availableSelectors.selectors"
                :click="getAvailableSelectors()"
                :clearable="true"
              ></v-combobox>
            </v-col>
          </v-row>

          <v-divider></v-divider>

          <v-row class="pl-2 pr-2 mt-5">
            <v-col cols="12" sm="6" lg="6">
              <v-combobox
                v-model="slice_to"
                :label="'Slice to'"
                :items="['gene', 'transcript']"
                :clearable="true"
              ></v-combobox>
            </v-col>
          </v-row>

          <v-row class="pl-2 pr-2 mt-0 mb-0">
            <v-col cols="12" sm="6" lg="6">
              <v-switch
                v-model="filter_out"
                label="Filter non original variant operations"
                color="primary"
              ></v-switch
            ></v-col>
          </v-row>

          <v-divider></v-divider>

          <v-row class="pl-2 pr-2 mt-5">
            <span class="example-link" @click="setExample()">Example</span>
          </v-row>

          <v-row class="pl-2 pb-5">
            <v-btn
              class="mt-5"
              color="primary"
              :disabled="!valid"
              :to="{
                name: 'Mapper',
                query: getParams(),
              }"
            >
              Map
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
          v-if="isMapped()"
          ref="successAlert"
          class="mt-10 mb-0"
          elevation="2"
          prominent
          rounded="0"
          color="success"
          type="success"
        >
          <v-row align="center">
            <v-col class="grow">
              <Description
                :description="response.mapped_description"
                css_class="ok-description-link-reverse"
                :to_name="'Normalizer'"
                :to_params="{
                  descriptionRouter: response.mapped_description,
                }"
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
            <v-col
              v-if="response.source && response.source == 'output'"
              class="grow font-weight-medium"
              >Unsuccessful mapping</v-col
            >
            <v-col v-else class="grow font-weight-medium"
              >Description could not be interpreted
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
                <div v-if="correctionsPerformed()" class="label-overline">
                  Input Description
                </div>
                <div
                  v-if="correctionsPerformed()"
                  :class="getInputDescriptionClass()"
                >
                  {{ inputDescription }}
                </div>
                <div v-if="response.infos">
                  <div class="label-overline">Corrections / Info Messages</div>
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
                  <div class="label-overline">Corrected Description</div>
                  <div class="ok-description">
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
import MutalyzerService from "../services/MutalyzerService.js";
import JsonPretty from "../components/JsonPretty.vue";
import SyntaxError from "../components/SyntaxError.vue";
import Description from "../components/Description.vue";

export default {
  components: {
    JsonPretty,
    SyntaxError,
    Description,
  },
  data: () => ({
    valid: true,
    rules: [(value) => !!value || "Required."],
    loadingOverlay: false,
    description: null,
    reference_id: null,
    selector_id: null,
    slice_to: null,
    filter_out: null,
    not_run: null,
    response: null,
    connectionErrors: null,
    showCorrections: false,
    availableSelectors: {},
  }),
  watch: {
    $route() {
      this.run();
    },
    referenceId() {
      if (this.availableSelectors.reference !== this.referenceId) {
        this.availableSelectors = {};
      }
    },
  },
  created: function () {
    this.run();
  },
  methods: {
    run: function () {
      this.setRouterParams();
      if (!this.not_run) {
        this.map();
      }
    },
    setRouterParams: function () {
      if (
        this.$route.query.description &&
        this.$route.query.description !== 0
      ) {
        this.description = this.$route.query.description;
      }
      if (
        this.$route.query.reference_id &&
        this.$route.query.reference_id !== 0
      ) {
        this.reference_id = this.$route.query.reference_id;
      }
      if (
        this.$route.query.selector_id &&
        this.$route.query.selector_id !== 0
      ) {
        this.selector_id = this.$route.query.selector_id;
      }
      if (this.$route.query.slice_to && this.$route.query.slice_to !== 0) {
        this.slice_to = this.$route.query.slice_to;
      }
      if (this.$route.query.not_run && this.$route.query.not_run !== 0) {
        if (this.$route.query.not_run === "true") {
          this.not_run = true;
        } else if (this.$route.query.not_run === "false") {
          this.not_run = false;
        }
      } else {
        this.not_run = false;
      }
      if (this.$route.query.filter_out && this.$route.query.filter_out !== 0) {
        if (this.$route.query.filter_out === "true") {
          this.filter_out = true;
        } else if (this.$route.query.filter_out === "false") {
          this.filter_out = false;
        }
      }
    },
    map: function () {
      if (this.description && this.reference_id) {
        this.loadingOverlay = true;
        this.response = null;
        this.connectionErrors = null;
        this.showCorrections = false;
        MutalyzerService.map(this.getParams())
          .then((response) => {
            if (response.data) {
              this.loadingOverlay = false;
              this.response = response.data;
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
    isMapped: function () {
      if (this.response && this.response.mapped_description) {
        return true;
      } else {
        return false;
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
    getParams: function () {
      let params = {
        description: this.description,
        reference_id: this.reference_id,
      };
      if (this.selector_id) {
        params.selector_id = this.selector_id;
      }
      if (this.slice_to) {
        params.slice_to = this.slice_to;
      }
      if (this.filter_out == true || this.filter_out == false) {
        params.filter_out = this.filter_out;
      }
      return params;
    },
    setExample: function () {
      this.description = "NM_003002.2:c.274G>T";
      this.reference_id = "NG_012337.3";
      this.selector_id = "NM_003002.4";
      this.slice_to = "transcript";
      this.filter_out = true;
    },
    getAvailableSelectors: function () {
      if (this.reference_id !== null && 0 !== this.reference_id.length) {
        if (
          this.availableSelectors &&
          this.availableSelectors.reference !== this.reference_id
        ) {
          MutalyzerService.getSelectors(this.reference_id)
            .then((response) => {
              if (response.data) {
                this.availableSelectors = response.data;
              }
            })
            .catch((error) => {
              this.availableSelectors = {
                reference: this.reference_id,
                error: error,
              };
            });
        }
      }
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>
